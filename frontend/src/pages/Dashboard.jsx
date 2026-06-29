import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";

function Dashboard() {
  const [documents, setDocuments] = useState([]);

  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch("https://house-of-edutech.onrender.com/api/documents", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      setDocuments(data);
    } catch (error) {
      console.log(error);
    }
  };

  const createDocument = async () => {
    try {
      const title = prompt("Enter document title");

      if (!title) return;

      const token = localStorage.getItem("token");

      const response = await fetch("https://house-of-edutech.onrender.com/api/documents", {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title,
        }),
      });

      const data = await response.json();

      setDocuments((prev) => [data, ...prev]);
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-slate-100 py-8 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
            <h1 className="text-3xl font-bold text-slate-800">My Documents</h1>

            <button
              onClick={createDocument}
              className="
              bg-blue-600
              hover:bg-blue-700
              text-white
              px-6
              py-3
              rounded-xl
              transition
            "
            >
              + New Document
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {documents.map((doc) => (
              <Link
                key={doc._id}
                to={`/documents/${doc._id}`}
                className="
                bg-white
                p-6
                rounded-2xl
                shadow-md
                hover:shadow-xl
                transition
              "
              >
                <h2 className="text-xl font-semibold text-slate-800 mb-3">
                  {doc.title}
                </h2>

                <p className="text-slate-500">Version {doc.version}</p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

export default Dashboard;
