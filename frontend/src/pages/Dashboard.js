import React, { useState, useEffect } from "react";
import { reportsAPI } from "../services/api";
import { TrendingUp, Users, DollarSign, PieChart } from "lucide-react";

function Dashboard() {
  const [reports, setReports] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const response = await reportsAPI.getSummary();
      setReports(response.data);
      setError(null);
    } catch (err) {
      setError("Failed to load reports");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading)
    return <div className="p-8 text-center">Loading dashboard...</div>;
  if (error) return <div className="p-8 text-center text-red-600">{error}</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Dashboard</h1>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">
                Total Donations
              </p>
              <p className="text-3xl font-bold text-gray-900 mt-2">
                ${reports?.total_donations?.toFixed(2) || 0}
              </p>
            </div>
            <DollarSign className="text-blue-500" size={40} />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Total Donors</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">
                {reports?.donor_count || 0}
              </p>
            </div>
            <Users className="text-green-500" size={40} />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">
                Total Transactions
              </p>
              <p className="text-3xl font-bold text-gray-900 mt-2">
                {reports?.donation_count || 0}
              </p>
            </div>
            <TrendingUp className="text-purple-500" size={40} />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Avg. Donation</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">
                $
                {(reports?.donation_count > 0
                  ? reports?.total_donations / reports?.donation_count
                  : 0
                ).toFixed(2)}
              </p>
            </div>
            <PieChart className="text-orange-500" size={40} />
          </div>
        </div>
      </div>

      {/* Top Donors */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Top Donors</h2>
        {reports?.top_donors && reports.top_donors.length > 0 ? (
          <div className="space-y-4">
            {reports.top_donors.map((donor, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-4 bg-gray-50 rounded"
              >
                <div>
                  <p className="font-medium text-gray-900">
                    {idx + 1}. {donor.name}
                  </p>
                </div>
                <p className="text-lg font-bold text-blue-600">
                  ${donor.total?.toFixed(2)}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-600">No donation data yet</p>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
