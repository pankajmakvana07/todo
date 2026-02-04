import React, { useEffect, useState, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import { InputText } from "primereact/inputtext";
import { Toast } from "primereact/toast";
import { Dropdown } from "primereact/dropdown";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";
import { Tree } from "primereact/tree";
import {
  fetchFolderStructure,
  fetchFolderChildren,
  createItem,
  deleteItem,
  renameItem,
  clearError,
  clearSuccess,
} from "../store/folderSlice";
import "./FolderStructure.css";

function FolderStructure() {
  const dispatch = useDispatch();
  const { folders, childrenMap, loading, error, success } = useSelector(
    (state) => state.folder,
  );
  const { user } = useSelector((state) => state.auth);

  const [showDialog, setShowDialog] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [selectedParentId, setSelectedParentId] = useState(null);
  const [operationType, setOperationType] = useState(null);
  const [treeData, setTreeData] = useState([]);
  const [expandedKeys, setExpandedKeys] = useState({});
  const [formData, setFormData] = useState({
    name: "",
    type: "folder",
    parentId: null,
  });
  const [errors, setErrors] = useState({});
  const toast = useRef(null);
  const hasFetchedRef = useRef(false);
  const hasShownToastRef = useRef(false);

  // Convert folders data to PrimeReact Tree format (with lazy loading support)
  const convertToTreeNodes = (items, parentMap = {}) => {
    return items.map((item) => {
      const nodeKey = item._id || item.id;
      const isFolder = item.type === "folder";
      const children = parentMap[nodeKey] || [];
      
      return {
        key: nodeKey,
        label: item.name,
        icon: isFolder ? "pi pi-fw pi-folder" : "pi pi-fw pi-file",
        data: item,
        children: isFolder && children.length > 0 ? convertToTreeNodes(children, parentMap) : [],
        leaf: !isFolder,
      };
    });
  };

  // Fetch folder structure on component mount
  useEffect(() => {
    if (hasFetchedRef.current) return;
    hasFetchedRef.current = true;

    // console.log("FolderStructure mounted, fetching data...");
    const checkServer = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/health");
        // console.log("Server health check:", response.ok);
      } catch (error) {
        // console.error("Server connection error:", error);
        toast.current?.show({
          severity: "error",
          summary: "Server Error",
          detail:
            "Cannot connect to server. Make sure it's running on port 5000.",
          life: 5000,
        });
      }
    };

    checkServer();
    dispatch(fetchFolderStructure());
  }, [dispatch]);

  // Convert folders to tree format when they change
  useEffect(() => {
    if (folders && folders.length > 0) {
      const nodes = convertToTreeNodes(folders, childrenMap);
      setTreeData(nodes);
      // Preserve existing expanded keys and add the parent folder if creating a new item
      setExpandedKeys((prevKeys) => {
        const newKeys = { ...prevKeys };
        // If a new item was just created, expand its parent folder
        if (selectedParentId) {
          newKeys[selectedParentId] = true;
        }
        return newKeys;
      });
    } else {
      setTreeData([]);
      // Don't reset expandedKeys here, preserve user's expand/collapse choices
    }
  }, [folders, childrenMap, selectedParentId]);

  // Show toast for success and refetch data (only on actual user actions)
  useEffect(() => {
    if (success && !hasShownToastRef.current) {
      hasShownToastRef.current = true;

      let message = "Item created successfully";
      if (operationType === "edit") {
        message = "Item updated successfully";
      } else if (operationType === "delete") {
        message = "Item deleted successfully";
      }

      // Show success message
      toast.current?.show({
        severity: "success",
        summary: "Success",
        detail: message,
        life: 3000,
      });

      // Store the current expanded state before refetching
      const previousExpandedKeys = { ...expandedKeys };

      // Refetch data after successful operation
      setTimeout(() => {
        dispatch(fetchFolderStructure());
        // If this operation affected a child item (create/edit/delete), also refetch that parent's children
        if (selectedParentId) {
          dispatch(fetchFolderChildren(selectedParentId));
        }
        dispatch(clearSuccess());
        hasShownToastRef.current = false;
        // Restore the expanded state
        setExpandedKeys(previousExpandedKeys);
      }, 500);

      // Reset all form state
      setShowDialog(false);
      setFormData({ name: "", type: "folder", parentId: null });
      setSelectedParentId(null);
      setEditingId(null);
      setOperationType(null);
      setErrors({});
    }
  }, [success, dispatch, operationType, expandedKeys]);

  useEffect(() => {
    if (error) {
      toast.current?.show({
        severity: "error",
        summary: "Error",
        detail: error,
        life: 3000,
      });
      dispatch(clearError());
    }
  }, [error, dispatch]);

  const validateForm = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = "Name is required";

    if (formData.type === "file") {
      const supportedExtensions = [
        ".js",
        ".ts",
        ".tsx",
        ".jsx",
        ".py",
        ".java",
        ".cpp",
        ".c",
        ".cs",
        ".rb",
        ".go",
        ".rs",
        ".php",
        ".swift",
        ".kt",
        ".scala",
        ".r",
        ".lua",
        ".pl",
        ".sh",
        ".bash",
        ".html",
        ".htm",
        ".xml",
        ".css",
        ".scss",
        ".sass",
        ".less",
        ".json",
        ".yaml",
        ".yml",
        ".toml",
        ".ini",
        ".cfg",
        ".conf",
        ".pdf",
        ".txt",
        ".md",
        ".markdown",
        ".rst",
        ".tex",
        ".doc",
        ".docx",
        ".odt",
        ".csv",
        ".xlsx",
        ".xls",
        ".jpg",
        ".jpeg",
        ".png",
        ".gif",
        ".svg",
        ".ico",
        ".webp",
        ".zip",
        ".rar",
        ".7z",
        ".tar",
        ".gz",
        ".sql",
        ".env",
        ".log",
        ".lock",
        ".map",
      ];
      const ext = formData.name
        .substring(formData.name.lastIndexOf("."))
        .toLowerCase();
      if (!supportedExtensions.includes(ext)) {
        newErrors.name =
          "Unsupported file extension. Supported: programming languages, documents, images, archives, config files, and more.";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleOpenDialog = (parentId = null, node = null) => {
    if (node) {
      // Edit mode - set selectedParentId to the parent of this item
      setEditingId(node.key);
      setSelectedParentId(node.data.parentId || null); // Use parent ID, not the item itself
      setFormData({
        name: node.label,
        type: node.data.type,
        parentId: node.data.parentId || null,
      });
    } else {
      // Create mode
      setEditingId(null);
      setSelectedParentId(parentId || null);
      setFormData({
        name: "",
        type: "folder",
        parentId: parentId || null,
      });
    }
    setErrors({});
    setShowDialog(true);
  };

  const handleSave = () => {
    if (!validateForm()) return;

    if (editingId) {
      setOperationType("edit");
      dispatch(renameItem({ itemId: editingId, name: formData.name }));
    } else {
      setOperationType("create");
      dispatch(
        createItem({
          name: formData.name,
          type: formData.type,
          parentId: selectedParentId,
        }),
      );
    }
  };

  const handleCancel = () => {
    setShowDialog(false);
    setEditingId(null);
    setSelectedParentId(null);
    setFormData({ name: "", type: "folder", parentId: null });
    setErrors({});
  };

  const handleDelete = (itemId, parentId) => {
    confirmDialog({
      message:
        "Are you sure you want to delete this item and all its contents?",
      header: "Confirm",
      icon: "pi pi-exclamation-triangle",
      accept: () => {
        setOperationType("delete");
        setSelectedParentId(parentId); // Set parent ID before deleting
        dispatch(deleteItem(itemId));
      },
    });
  };

  const handleTreeToggle = (e) => {
    const newExpandedKeys = e.value || {};
    setExpandedKeys(newExpandedKeys);

    // Check which folders were just expanded
    Object.keys(newExpandedKeys).forEach((key) => {
      if (newExpandedKeys[key] && (!expandedKeys[key] || !expandedKeys[key])) {
        // This folder was just expanded, fetch its children if not already loaded
        if (!childrenMap[key]) {
          dispatch(fetchFolderChildren(key));
        }
      }
    });
  };

  const nodeTemplate = (node) => {
    const isFolder = node.data.type === "folder";
    return (
      <div className="tree-node-template" onClick={(e) => e.stopPropagation()}>
        <span className="node-label">{node.label}</span>
        <div className="node-actions-inline">
          {isFolder && (
            <Button
              icon="pi pi-plus"
              className="p-button-rounded p-button-sm p-button-success p-button-text"
              onClick={(e) => {
                e.stopPropagation();
                handleOpenDialog(node.key);
              }}
              title="Add item to this folder"
            />
          )}
          <Button
            icon="pi pi-pencil"
            className="p-button-rounded p-button-sm p-button-warning p-button-text"
            onClick={(e) => {
              e.stopPropagation();
              handleOpenDialog(node.key, node);
            }}
            title="Rename"
          />
          <Button
            icon="pi pi-trash"
            className="p-button-rounded p-button-sm p-button-danger p-button-text"
            onClick={(e) => {
              e.stopPropagation();
              handleDelete(node.key, node.data.parentId);
            }}
            title="Delete"
          />
        </div>
      </div>
    );
  };

  if (loading && !treeData.length) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-100 p-4 flex items-center justify-center">
        <div className="text-center">
          <i className="pi pi-spin pi-spinner text-4xl text-blue-600"></i>
          <p className="mt-4 text-gray-600">Loading folder structure...</p>
          {error && <p className="mt-2 text-red-600 text-sm">Error: {error}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-100 p-4 ">
      <Toast ref={toast} />
      <ConfirmDialog />

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900">Folder Management</h1>
        <p className="text-gray-600">
          Manage your folder and file structure - {user?.firstName || "User"}
        </p>
      </div>

      {/* Folder Structure Section */}
      <div className="bg-white shadow-lg rounded-lg p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-2xl font-semibold">Folder Structure</h3>
          <Button
            label="New Folder"
            icon="pi pi-plus"
            className="p-button-success"
            onClick={() => handleOpenDialog(null)}
            loading={loading}
          />
        </div>

        {/* PrimeReact Tree Component */}
        {treeData.length === 0 ? (
          <div className="text-center py-12">
            <i className="pi pi-inbox text-6xl text-gray-300 block mb-4"></i>
            <p className="text-gray-500 text-lg">No folders</p>
          </div>
        ) : (
          <Tree
            value={treeData}
            expandedKeys={expandedKeys}
            onToggle={handleTreeToggle}
            nodeTemplate={nodeTemplate}
            className="w-full p-tree-custom"
            metaKeySelection={false}
          />
        )}
      </div>

      {/* Add/Edit Item Dialog */}
      <Dialog
        visible={showDialog}
        onHide={handleCancel}
        header={editingId ? "Edit Item" : "Add New Item"}
        modal
        style={{ width: "90vw", maxWidth: "550px" }}
      >
        <div className="space-y-4">
          {/* Item Type */}
          {!editingId && (
            <div>
              <label className="block text-gray-700 font-semibold mb-2">
                Item Type *
              </label>
              <Dropdown
                value={formData.type}
                onChange={(e) => {
                  setFormData({ ...formData, type: e.value });
                  setErrors({ ...errors, name: "" });
                }}
                options={[
                  { label: "Folder", value: "folder" },
                  { label: "File", value: "file" },
                ]}
                placeholder="Select type"
                className="w-full"
              />
            </div>
          )}

          {/* Item Name */}
          <div>
            <label className="block text-gray-700 font-semibold mb-2">
              {formData.type === "file" ? "File Name" : "Folder Name"} *
            </label>
            <div className="flex gap-2 items-center">
              <InputText
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                placeholder={
                  formData.type === "file"
                    ? "e.g., document.pdf"
                    : "Enter folder name"
                }
                className={`w-full ${errors.name ? "p-invalid" : ""}`}
              />
              {formData.type === "file" && (
                <span className="text-sm text-gray-500">
                  e.g., .py, .js, .pdf
                </span>
              )}
            </div>
            {errors.name && <small className="p-error">{errors.name}</small>}
          </div>

          {/* Buttons */}
          <div className="flex gap-3 justify-end pt-4">
            <Button
              label="Cancel"
              icon="pi pi-times"
              onClick={handleCancel}
              className="p-button-secondary"
            />
            <Button
              label={editingId ? "Update" : "Create"}
              icon={editingId ? "pi pi-check" : "pi pi-plus"}
              onClick={handleSave}
              className="p-button-success"
              loading={loading}
            />
          </div>
        </div>
      </Dialog>
    </div>
  );
}

export default FolderStructure;
