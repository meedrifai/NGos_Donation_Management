import React, { useState, useEffect } from "react";
import { donorAPI } from "../services/api";
import { Trash2, Edit2, Plus } from "lucide-react";

function Donors() {
  const [donors, setDonors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    organization: "",
  });

  useEffect(() => {
    fetchDonors();
  }, []);

  const fetchDonors = async () => {
    try {
      setLoading(true);
      const response = await donorAPI.getAll();
      setDonors(response.data);
      setError(null);
    } catch (err) {
      setError("Failed to load donors");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email) {
      setError("Name and email are required");
      return;
    }

    try {
      if (editingId) {
        await donorAPI.update(editingId, formData);
      } else {
        await donorAPI.create(formData);
      }
      setFormData({ name: "", email: "", phone: "", organization: "" });
      setEditingId(null);
      setShowForm(false);
      fetchDonors();
    } catch (err) {
      setError("Failed to save donor");
      console.error(err);
    }
  };

  const handleEdit = (donor) => {
    setFormData({
      name: donor.name,
      email: donor.email,
      phone: donor.phone,
      organization: donor.organization,
    });
    setEditingId(donor.id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure?")) {
      try {
        await donorAPI.delete(id);
        fetchDonors();
      } catch (err) {
        setError("Failed to delete donor");
      }
    }
  };

  if (loading) return <div className="p-8 text-center">Loading donors...</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Donors</h1>
        <button
          onClick={() => {
            setShowForm(!showForm);
            setEditingId(null);
            setFormData({ name: "", email: "", phone: "", organization: "" });
          }}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2"
        >
          <Plus size={20} /> Add Donor
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {/* Form */}
      {showForm && (
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="Name"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                className="border border-gray-300 rounded px-3 py-2"
                required
              />
              <input
                type="email"
                placeholder="Email"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                className="border border-gray-300 rounded px-3 py-2"
                required
              />
              <input
                type="tel"
                placeholder="Phone"
                value={formData.phone}
                onChange={(e) =>
                  setFormData({ ...formData, phone: e.target.value })
                }
                className="border border-gray-300 rounded px-3 py-2"
              />
              <input
                type="text"
                placeholder="Organization"
                value={formData.organization}
                onChange={(e) =>
                  setFormData({ ...formData, organization: e.target.value })
                }
                className="border border-gray-300 rounded px-3 py-2"
              />
            </div>
            <div className="flex gap-2 mt-4">
              <button
                type="submit"
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
              >
                {editingId ? "Update" : "Add"} Donor
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingId(null);
                  setFormData({
                    name: "",
                    email: "",
                    phone: "",
                    organization: "",
                  });
                }}
                className="bg-gray-400 text-white px-4 py-2 rounded-lg hover:bg-gray-500"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Donors List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {donors.map((donor) => (
          <div
            key={donor.id}
            className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition"
          >
            <h3 className="text-lg font-bold text-gray-900">{donor.name}</h3>
            <p className="text-sm text-gray-600 mt-1">{donor.email}</p>
            {donor.phone && (
              <p className="text-sm text-gray-600">{donor.phone}</p>
            )}
            {donor.organization && (
              <p className="text-sm text-gray-600">{donor.organization}</p>
            )}
            <div className="mt-4 pt-4 border-t border-gray-200">
              <p className="text-sm font-medium text-gray-700">
                Total Donated:{" "}
                <span className="text-green-600">
                  ${donor.total_donated?.toFixed(2)}
                </span>
              </p>
            </div>
            <div className="flex gap-2 mt-4">
              <button
                onClick={() => handleEdit(donor)}
                className="flex-1 bg-blue-500 text-white px-3 py-2 rounded hover:bg-blue-600 flex items-center justify-center gap-2"
              >
                <Edit2 size={16} /> Edit
              </button>
              <button
                onClick={() => handleDelete(donor.id)}
                className="flex-1 bg-red-500 text-white px-3 py-2 rounded hover:bg-red-600 flex items-center justify-center gap-2"
              >
                <Trash2 size={16} /> Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {donors.length === 0 && !loading && (
        <div className="text-center py-12">
          <p className="text-gray-600 text-lg">
            No donors yet. Add your first donor!
          </p>
        </div>
      )}
    </div>
  );
}

export default Donors;
