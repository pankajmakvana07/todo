import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Card } from "primereact/card";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Badge } from "primereact/badge";
import { getAllUsers } from "../store/authSlice";
import { Button } from "primereact/button";

function Users() {
  const dispatch = useDispatch();
  const { users, isLoading } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(getAllUsers());
  }, [dispatch]);

  const roleBodyTemplate = (rowData) => {
    const severity = rowData.role === "admin" ? "danger" : "success";
    return (
      <Badge value={rowData.role?.toUpperCase()} severity={severity}></Badge>
    );
  };

  const createdAtBodyTemplate = (rowData) => {
    return new Date(rowData.createdAt).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const actionBodyTemplate = (rowData) => (
      <div className="flex gap-2">
        <Button
          icon="pi pi-pencil"
          rounded
          outlined
          severity="info"
          // onClick={() => handleOpenDialog(rowData)}
        />
        <Button
          icon="pi pi-trash"
          rounded
          outlined
          // onClick={() => handleDelete(rowData.id)}
        />
      </div>
    );

  const headerTemplate = () => (
    <div className="flex items-center justify-between">
      <h3 className="text-2xl font-bold text-blue-600 flex items-center gap-3">
        <i className="pi pi-users"></i>
        All Users
      </h3>
      <Badge value={users?.length || 0} severity="info"></Badge>
    </div>
  );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-100 p-6 flex items-center justify-center">
        <Card className="w-full max-w-md text-center py-8">
          <i className="pi pi-spin pi-spinner text-5xl text-blue-600"></i>
          <p className="mt-4 text-gray-600 text-lg">Loading users...</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-100 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-2">
            <i className="pi pi-users mr-2 text-blue-600"></i>
            User Management
          </h1>
          <p className="text-gray-600 text-lg">
            View and manage all registered users
          </p>
        </div>

        {/* Users Table Section */}
        <Card className="shadow-xl rounded-2xl p-0">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 text-white">
            <h3 className="text-2xl font-bold flex items-center gap-3">
              <i className="pi pi-list"></i>
              Users Directory
            </h3>
          </div>
          <div className="p-8">
            <DataTable
              value={users}
              header={headerTemplate}
              responsiveLayout="scroll"
              paginator
              rows={10}
              paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
              rowsPerPageOptions={[5, 10, 20]}
              currentPageReportTemplate="Showing {first} to {last} of {totalRecords} users"
              emptyMessage="No users found"
              className="p-datatable-striped"
              stripedRows
              style={{ minWidth: "100%" }}
              removableSort
            >
              <Column
                field="firstName"
                header="First Name"
                sortable
                style={{ minWidth: "150px" }}
              />
              <Column
                field="lastName"
                header="Last Name"
                sortable
                style={{ minWidth: "150px" }}
              />
              <Column
                field="email"
                header="Email"
                sortable
                style={{ minWidth: "200px" }}
              />
              <Column
                field="role"
                header="Role"
                body={roleBodyTemplate}
                sortable
                style={{ minWidth: "120px" }}
              />
              <Column
                field="createdAt"
                header="Joined Date"
                body={createdAtBodyTemplate}
                sortable
                style={{ minWidth: "150px" }}
              />
              <Column
                body={actionBodyTemplate}
                header="Actions"
                style={{ minWidth: "120px" }}
                exportable={false}
              />
            </DataTable>
          </div>
        </Card>
      </div>
    </div>
  );
}

export default Users;
