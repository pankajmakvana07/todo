import React, { useEffect, useState, useRef } from "react";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import { InputText } from "primereact/inputtext";
import { Toast } from "primereact/toast";

function FolderStructure() {
  const [folders, setFolders] = useState([]); 
  const [showDialog, setShowDialog] = useState(false);
  const [formData, setFormData] = useState({
    folderName: "",
  });
  const [errors, setErrors] = useState({});
  const toast = useRef(null);

  const handleOpenDialog = () => {
    setFormData({ folderName: "" }); 
    setErrors({});
    setShowDialog(true);
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.folderName.trim()) newErrors.folderName = "Folder name is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (!validateForm()) return;

    // Adding the new folder to the list
    setFolders((prevFolders) => [...prevFolders, formData.folderName]);

    // Show success message
    toast.current?.show({
      severity: "success",
      summary: "Success",
      detail: "Folder created successfully",
      life: 3000,
    });

    setShowDialog(false); // Close dialog after save
  };

  const handleCancel = () => {
    setShowDialog(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-100 p-4">
      <Toast ref={toast} />

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900">Folder Management</h1>
        <p className="text-gray-600">Create and manage your folder structure</p>
      </div>

      {/* Folder List Section */}
      <div className="bg-white shadow-lg rounded-lg p-4 mt-6 relative">
        <h3 className="text-2xl font-semibold mb-4">Folders</h3>

        {/* Add Folder Button positioned at the top-right inside the content section */}
        <div className="absolute top-4 right-4">
          <Button
            label="Add Folder"
            icon="pi pi-plus"
            className="p-button-success"
            onClick={handleOpenDialog}
          />
        </div>

        {/* Folder List */}
        <ul className="list-disc pl-6">
          {folders.length === 0 ? (
            <li>No folders available. Add a new folder.</li>
          ) : (
            folders.map((folder, index) => (
              <li key={index} className="text-lg text-gray-700">{folder}</li>
            ))
          )}
        </ul>
      </div>

      {/* Add Folder Dialog */}
      <Dialog
        visible={showDialog}
        onHide={handleCancel}
        header="Add New Folder"
        modal
        style={{ width: "90vw", maxWidth: "550px" }}
      >
        <div className="space-y-4">
          {/* Folder Name */}
          <div>
            <label className="block text-gray-700 font-semibold mb-2">
              Folder Name *
            </label>
            <InputText
              value={formData.folderName}
              onChange={(e) => setFormData({ ...formData, folderName: e.target.value })}
              placeholder="Enter folder name"
              className={`w-full ${errors.folderName ? "p-invalid" : ""}`}
            />
            {errors.folderName && <small className="p-error">{errors.folderName}</small>}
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
              label="Save"
              icon="pi pi-check"
              onClick={handleSave}
              className="p-button-success"
            />
          </div>
        </div>
      </Dialog>
    </div>
  );
}

export default FolderStructure;
