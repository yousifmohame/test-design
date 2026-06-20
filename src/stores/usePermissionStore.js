import { create } from 'zustand';
import api from '../api/axios';
import {
  manualPermissionRegistryMeta,
  manualPermissionTree,
  manualFlatPermissions,
} from '../constants/manualPermissionTree';
// =========================================================
// Helper Functions (دوال مساعدة للتعامل مع الهيكل الشجري)
// =========================================================

const cloneTree = (tree) => JSON.parse(JSON.stringify(tree || []));
const cloneManualTree = () => cloneTree(manualPermissionTree);
const cloneManualFlatPermissions = () => cloneTree(manualFlatPermissions);

const normalizeApiArray = (payload) => {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.items)) return payload.items;
  if (Array.isArray(payload?.permissions)) return payload.permissions;
  if (Array.isArray(payload?.tree)) return payload.tree;
  return [];
};

const mergeNodeListsById = (primaryNodes = [], fallbackNodes = []) => {
  const merged = cloneTree(primaryNodes);

  const mergeSingleNode = (existingNode, fallbackNode) => {
    const existingChildren = Array.isArray(existingNode.children)
      ? existingNode.children
      : [];
    const fallbackChildren = Array.isArray(fallbackNode.children)
      ? fallbackNode.children
      : [];

    return {
      ...fallbackNode,
      ...existingNode,
      children: mergeNodeListsById(existingChildren, fallbackChildren),
    };
  };

  fallbackNodes.forEach((fallbackNode) => {
    const existingIndex = merged.findIndex((node) => node.id === fallbackNode.id);

    if (existingIndex >= 0) {
      merged[existingIndex] = mergeSingleNode(merged[existingIndex], fallbackNode);
    } else {
      merged.push(fallbackNode);
    }
  });

  return merged;
};

const mergeFlatPermissionsByCode = (primary = [], fallback = []) => {
  const byKey = new Map();

  [...fallback, ...primary].forEach((permission) => {
    if (!permission) return;
    const key = permission.code || permission.id;
    if (!key) return;

    byKey.set(key, {
      ...byKey.get(key),
      ...permission,
      id: permission.id || key,
      code: permission.code || key,
    });
  });

  return Array.from(byKey.values()).sort((a, b) => {
    const aNumber = a.permissionNumber ?? Number.MAX_SAFE_INTEGER;
    const bNumber = b.permissionNumber ?? Number.MAX_SAFE_INTEGER;

    if (aNumber !== bNumber) return aNumber - bNumber;
    return String(a.name || a.code || '').localeCompare(String(b.name || b.code || ''), 'ar');
  });
};

const removeNode = (nodes, id) => {
  for (let i = 0; i < nodes.length; i++) {
    if (nodes[i].id === id) {
      return nodes.splice(i, 1)[0];
    }
    if (nodes[i].children) {
      const found = removeNode(nodes[i].children, id);
      if (found) return found;
    }
  }
  return null;
};

const insertNode = (nodes, nodeToInsert, parentId, pos = 'end') => {
  if (!parentId || parentId === 'root') {
    pos === 'end' ? nodes.push(nodeToInsert) : nodes.unshift(nodeToInsert);
    return true;
  }
  
  for (let node of nodes) {
    if (node.id === parentId) {
      if (!node.children) node.children = [];
      pos === 'end' ? node.children.push(nodeToInsert) : node.children.unshift(nodeToInsert);
      return true;
    }
    if (node.children && insertNode(node.children, nodeToInsert, parentId, pos)) {
      return true;
    }
  }
  return false;
};

const renameInTree = (nodes, id, name) => {
  for (let node of nodes) {
    if (node.id === id) {
      node.name = name;
      return true;
    }
    if (node.children && renameInTree(node.children, id, name)) return true;
  }
  return false;
};

const deleteFromTree = (nodes, id) => {
  for (let i = 0; i < nodes.length; i++) {
    if (nodes[i].id === id) {
      nodes.splice(i, 1);
      return true;
    }
    if (nodes[i].children && deleteFromTree(nodes[i].children, id)) return true;
  }
  return false;
};

const collectAllNodeIds = (nodes, expanded = new Set()) => {
  nodes.forEach(node => {
    expanded.add(node.id);
    if (node.children && node.children.length > 0) {
      collectAllNodeIds(node.children, expanded);
    }
  });
  return expanded;
};


// =========================================================
// Zustand Store (إدارة الحالة)
// =========================================================

const usePermissionStore = create((set, get) => ({
  // --- State ---
  permissionTree: cloneManualTree(),
  flatPermissions: cloneManualFlatPermissions(),
  selectedNodes: new Set(),
  expandedNodes: new Set(['manual-root']),
  draggedNode: null,
  isLoading: false,
  error: null,
  searchQuery: '',
  permissionSource: 'manual',
  permissionRegistryMeta: manualPermissionRegistryMeta,
  
  // --- Basic Actions ---
  setPermissionTree: (tree) => set({ permissionTree: tree }),
  setFlatPermissions: (permissions) => set({ flatPermissions: permissions }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  setSearchQuery: (query) => set({ searchQuery: query }),
  setDraggedNode: (node) => set({ draggedNode: node }),
  loadManualPermissionTree: () => {
    const tree = cloneManualTree();
    const flatPermissions = cloneManualFlatPermissions();

    set({
      permissionTree: tree,
      flatPermissions,
      expandedNodes: collectAllNodeIds(tree),
      permissionSource: 'manual',
      permissionRegistryMeta: manualPermissionRegistryMeta,
      error: null,
    });
  },
  
  // --- Toggles & Expansions ---
  toggleNodeExpansion: (nodeId) => {
    const expandedNodes = new Set(get().expandedNodes);
    expandedNodes.has(nodeId) ? expandedNodes.delete(nodeId) : expandedNodes.add(nodeId);
    set({ expandedNodes });
  },
  
  toggleNodeSelection: (nodeId) => {
    const selectedNodes = new Set(get().selectedNodes);
    selectedNodes.has(nodeId) ? selectedNodes.delete(nodeId) : selectedNodes.add(nodeId);
    set({ selectedNodes });
  },
  
  expandAll: () => {
    set({ expandedNodes: collectAllNodeIds(get().permissionTree) });
  },
  
  collapseAll: () => {
    set({ expandedNodes: new Set(['manual-root']) });
  },
  
  // --- Tree Manipulations ---
  moveNode: async (nodeId, targetParentId, position = 'end') => {
    const { permissionTree, syncWithBackend } = get();
    const newTree = cloneTree(permissionTree);
    const nodeToMove = removeNode(newTree, nodeId);
    
    if (nodeToMove) {
      insertNode(newTree, nodeToMove, targetParentId, position);
      set({ permissionTree: newTree });
      await syncWithBackend(newTree);
    }
  },
  
  addGroup: async (name, type = 'sub_module', parentId = null) => {
    const { permissionTree, syncWithBackend } = get();
    const newGroup = {
      id: `sub-${Date.now()}`, // Temporary ID
      name,
      type,
      children: []
    };
    
    const newTree = cloneTree(permissionTree);
    insertNode(newTree, newGroup, parentId, 'end');
    set({ permissionTree: newTree });
    
    await syncWithBackend(newTree);
  },
  
  renameNode: async (nodeId, newName) => {
    const { permissionTree, syncWithBackend } = get();
    const newTree = cloneTree(permissionTree);
    
    if (renameInTree(newTree, nodeId, newName)) {
      set({ permissionTree: newTree });
      await syncWithBackend(newTree);
    }
  },
  
  deleteNode: async (nodeId) => {
    const { permissionTree, syncWithBackend } = get();
    const newTree = cloneTree(permissionTree);
    
    if (deleteFromTree(newTree, nodeId)) {
      set({ permissionTree: newTree });
      await syncWithBackend(newTree);
    }
  },
  
  // --- API Integrations ---
  syncWithBackend: async (tree) => {
    try {
      set({ isLoading: true, error: null });
      
      // استخدام axios بدلاً من fetch لإرسال التوكن تلقائياً
      await api.post('/permissions/tree/sync', { tree });
      
      await get().loadPermissionTree();
    } catch (error) {
      set({ error: error.response?.data?.message || error.message });
      console.error('Sync error:', error);
    } finally {
      set({ isLoading: false });
    }
  },

  syncManualPermissionTreeToBackend: async () => {
    const tree = cloneManualTree();
    const flatPermissions = cloneManualFlatPermissions();

    set({
      permissionTree: tree,
      flatPermissions,
      expandedNodes: collectAllNodeIds(tree),
      permissionSource: 'manual',
      permissionRegistryMeta: manualPermissionRegistryMeta,
      error: null,
    });

    try {
      set({ isLoading: true, error: null });
      await api.post('/permissions/tree/sync', { tree });
      await get().loadPermissionTree();
      return { synced: true };
    } catch (error) {
      console.warn('Manual permission tree loaded locally; backend sync failed:', error);
      set({ error: null, permissionSource: 'manual_local_only' });
      return {
        synced: false,
        message: error.response?.data?.message || error.message,
      };
    } finally {
      set({ isLoading: false });
    }
  },
  
  loadPermissionTree: async () => {
    try {
      set({ isLoading: true, error: null });
      
      const response = await api.get('/permissions/tree');
      const backendTree = normalizeApiArray(response.data);
      const tree = backendTree.length
        ? mergeNodeListsById(backendTree, cloneManualTree())
        : cloneManualTree();

      set({
        permissionTree: tree,
        expandedNodes: get().expandedNodes.size ? get().expandedNodes : collectAllNodeIds(tree),
        permissionSource: backendTree.length ? 'backend_merged_with_manual' : 'manual',
        permissionRegistryMeta: manualPermissionRegistryMeta,
      });
      
    } catch (error) {
      console.warn('Permission tree API unavailable, using manual AccessControl tree:', error);
      const tree = cloneManualTree();
      set({
        permissionTree: tree,
        expandedNodes: collectAllNodeIds(tree),
        permissionSource: 'manual_fallback',
        permissionRegistryMeta: manualPermissionRegistryMeta,
        error: null,
      });
    } finally {
      set({ isLoading: false });
    }
  },
  
  loadFlatPermissions: async () => {
    try {
      set({ isLoading: true, error: null });
      
      const response = await api.get('/permissions/individual');
      const backendPermissions = normalizeApiArray(response.data);

      set({
        flatPermissions: mergeFlatPermissionsByCode(backendPermissions, cloneManualFlatPermissions()),
        permissionRegistryMeta: manualPermissionRegistryMeta,
      });
      
    } catch (error) {
      console.warn('Flat permissions API unavailable, using manual AccessControl permissions:', error);
      set({
        flatPermissions: cloneManualFlatPermissions(),
        permissionRegistryMeta: manualPermissionRegistryMeta,
        error: null,
      });
    } finally {
      set({ isLoading: false });
    }
  },
}));

export default usePermissionStore;
