import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import socket from "../socket";
import VersionSidebar from "../components/VersionSidebar";

import { saveDocumentOffline, getDocumentOffline, addToSyncQueue, getSyncQueue, clearSyncQueue,} from "../utils/indexedDB";

function DocumentEditor() {
  const { id } = useParams();

  const [content, setContent] = useState("");
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [summary, setSummary] = useState("");
  const [loadingSummary, setLoadingSummary] = useState(false);

 

  const fetchDocument = async () => {
    try {
      // Load from IndexedDB first
      const offlineContent = await getDocumentOffline(id);

      if (offlineContent) {
        setContent(offlineContent);
      }

      // Load latest from server
      const token = localStorage.getItem("token");

      const response = await fetch(
        `https://house-of-edutech.onrender.com/api/documents/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      setContent(data.content || "");

      // Save latest locally
      await saveDocumentOffline(id, data.content);
    } catch (error) {
      console.log("Offline Mode Active");
    }
  };


  useEffect(() => {
    fetchDocument();

    socket.emit("join-document", id);

    socket.on("receive-changes", (newContent) => {
      setContent(newContent);
    });

    return () => {
      socket.off("receive-changes");
    };
  }, [id]);

  
  // Sync Offline Changes

  const syncOfflineChanges = async () => {
    try {
      const token = localStorage.getItem("token");

      const queue = await getSyncQueue();

      for (const item of queue) {
        await fetch(`https://house-of-edutech.onrender.com/api/documents/${item.documentId}`, {
          method: "PUT",

          headers: {
            "Content-Type": "application/json",

            Authorization: `Bearer ${token}`,
          },

          body: JSON.stringify({
            content: item.content,
          }),
        });
      }

      await clearSyncQueue();

      console.log("Offline changes synced");
    } catch (error) {
      console.log(error);
    }
  };

  
  // Online / Offline Listener

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);

      syncOfflineChanges();
    };

    const handleOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener("online", handleOnline);

    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);

      window.removeEventListener("offline", handleOffline);
    };
  }, []);

 

  const handleChange = async (e) => {
    const value = e.target.value;

    setContent(value);

    // Save locally
    await saveDocumentOffline(id, value);

    // Real-time sync
    socket.emit("send-changes", {
      documentId: id,
      content: value,
    });

    try {
      const token = localStorage.getItem("token");

      await fetch(`https://house-of-edutech.onrender.com/api/documents/${id}`, {
        method: "PUT",

        headers: {
          "Content-Type": "application/json",

          Authorization: `Bearer ${token}`,
        },

        body: JSON.stringify({
          content: value,
        }),
      });
    } catch (error) {
      console.log("Saved to sync queue");

      await addToSyncQueue(id, value);
    }
  };

  const generateSummary = async () => {
    try {
      if (!content.trim()) {
        alert("Please write some content first");
        return;
      }

      setLoadingSummary(true);

      const token = localStorage.getItem("token");

      const response = await fetch("https://house-of-edutech.onrender.com/api/ai/summary", {
        method: "POST",

        headers: {
          "Content-Type": "application/json",

          Authorization: `Bearer ${token}`,
        },

        body: JSON.stringify({
          content,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.message);
        return;
      }

      setSummary(data.summary);
    } catch (error) {
      console.log(error);

      alert("AI Summary Failed");
    } finally {
      setLoadingSummary(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 py-6 px-3 md:px-8">
      <div
        className="
          max-w-7xl
          mx-auto
          grid
          grid-cols-1
          lg:grid-cols-4
          gap-6
        "
      >

        <div className="lg:col-span-3">
          <div className="bg-white rounded-2xl shadow-lg p-4 md:p-8">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-6">
              <h1 className="text-2xl md:text-3xl font-bold text-slate-800">
                Collaborative Document Editor
              </h1>

              <span
                className={`
          px-4
          py-2
          rounded-full
          text-sm
          w-fit
          ${
            isOnline ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
          }
        `}
              >
                {isOnline ? "Online • Live Collaboration" : "Offline Mode"}
              </span>
            </div>

            {/* AI Button */}
            <div className="flex gap-3 mb-4 flex-wrap">
              <button
                onClick={generateSummary}
                disabled={loadingSummary}
                className="
          bg-purple-600
          hover:bg-purple-700
          text-white
          px-4
          py-2
          rounded-xl
          transition
        "
              >
                {loadingSummary ? "Generating..." : "✨ Generate AI Summary"}
              </button>
            </div>
            <textarea
              value={content}
              onChange={handleChange}
              placeholder="Start writing your document..."
              className="
        w-full
        h-[65vh]
        md:h-[75vh]
        border
        border-slate-300
        rounded-xl
        p-4
        md:p-6
        text-sm
        md:text-lg
        focus:outline-none
        focus:ring-2
        focus:ring-blue-500
        resize-none
      "
            />

            {summary && (
              <div
                className="
          mt-6
          bg-purple-50
          border
          border-purple-200
          rounded-xl
          p-5
        "
              >
                <h3
                  className="
            text-lg
            font-bold
            text-purple-700
            mb-3
          "
                >
                  ✨ AI Summary
                </h3>

                <p
                  className="
            text-slate-700
            leading-7
          "
                >
                  {summary}
                </p>
              </div>
            )}
          </div>
        </div>


        <div className="lg:col-span-1">
          <VersionSidebar documentId={id} refreshEditor={fetchDocument} />
        </div>
      </div>
    </div>
  );
}

export default DocumentEditor;
