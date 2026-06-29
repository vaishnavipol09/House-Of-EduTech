import { useEffect, useState } from "react";

function VersionSidebar({ documentId, refreshEditor }) {
  const [versions, setVersions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchVersions();
  }, [documentId]);

  const fetchVersions = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        `https://house-of-edutech.onrender.com/api/documents/${documentId}/versions`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      setVersions(data);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = async (versionId) => {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        `https://house-of-edutech.onrender.com/api/documents/versions/${versionId}/restore`,
        {
          method: "PUT",

          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message);
        return;
      }

      alert("Version Restored Successfully");

      await refreshEditor();
      await fetchVersions();
    } catch (error) {
      console.log(error);
    }
  };

    
  return (
    <div className="bg-white rounded-2xl shadow-lg p-5 sticky top-6">
      <h2 className=" text-xl font-bold text-slate-800 mb-5">
        Version History
      </h2>

      {loading ? (
        <p className="text-slate-500">Loading versions...</p>
      ) : versions.length === 0 ? (
        <p className="text-slate-500">No versions available</p>
      ) : (
        <div className="space-y-4">
          {versions.map((version) => (
            <div
              key={version._id}
              className="border border-slate-200 rounded-xl p-4 hover:shadow-md transition">
              <h3 className="font-semibold text-slate-700">
                Version {version.versionNumber}
              </h3>

              <p
                className="text-xs text-slate-500 mt-1">
                {new Date(version.createdAt).toLocaleString()}
              </p>

              <button
                onClick={() => handleRestore(version._id)}
                className="mt-3 w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg transition">
                Restore
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default VersionSidebar;
