import { useState, useEffect } from "react";
import axios from "axios";
import "./App.css";

function App() {
  const [longUrl, setLongUrl] = useState("");
  const [shortUrl, setShortUrl] = useState("");
  const [actualShortUrl, setActualShortUrl] = useState(""); // Add this for the working URL
  const [history, setHistory] = useState(() => {
    const saved = localStorage.getItem("urlHistory");
    return saved ? JSON.parse(saved) : [];
  });
  const [showHistory, setShowHistory] = useState(false);
  const [toast, setToast] = useState("");

  // Modal state
  const [modal, setModal] = useState({
    show: false,
    message: "",
    onConfirm: null,
  });

   // Shorten URL
   const handleShorten = async () => {
    if (!longUrl.trim()) {
      showModal("Please enter a URL", null);
      return;
    }
    try {
      const res = await axios.post("http://localhost:5000/shorten", { longUrl });
      const shortId = res.data.shortUrl.split("/").pop(); // Extract the ID
      const displayUrl = `https://short.ly/${shortId}`; // Pretty display URL
      const actualUrl = res.data.shortUrl; // Actual working URL

      setShortUrl(displayUrl); // Display the pretty version
      setActualShortUrl(actualUrl); // Store the working URL

      const newHistoryItem = {
        original: longUrl,
        shortDisplay: displayUrl,
        shortActual: actualUrl, // Store actual URL for clicking
      };

      const updatedHistory = [newHistoryItem, ...history];
      setHistory(updatedHistory);
      localStorage.setItem("urlHistory", JSON.stringify(updatedHistory));

      setLongUrl("");
    } catch (err) {
      console.error(err);
      showModal("Error shortening URL", null);
    }
  };

  // Copy to clipboard
  const handleCopy = (url) => {
    navigator.clipboard.writeText(url);
    setToast("Copied to clipboard!");
  };

  // Delete specific history entry
  const handleDelete = (index) => {
    if (history.length === 0) {
      showModal("Nothing to delete", null);
      return;
    }

    const updatedHistory = [...history];
    updatedHistory.splice(index, 1);
    setHistory(updatedHistory);
    localStorage.setItem("urlHistory", JSON.stringify(updatedHistory));
    setToast("Deleted successfully!");
  };

  // Clear all history
  const clearHistory = () => {
    if (history.length === 0) {
      showModal("Nothing to clear", null);
      return;
    }
    showModal("Clear all history?", () => {
      setHistory([]);
      localStorage.removeItem("urlHistory");
      setToast("History cleared!");
    });
  };

  // Toast auto-hide
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(""), 2000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  // Trigger shorten on Enter key
  const handleKeyPress = (e) => {
    if (e.key === "Enter") handleShorten();
  };

  // Show modal helper
  const showModal = (message, onConfirm) => {
    setModal({ show: true, message, onConfirm });
  };

  // Hide modal
  const hideModal = () => {
    setModal({ show: false, message: "", onConfirm: null });
  };

  // Confirm modal
  const confirmModal = () => {
    if (modal.onConfirm) modal.onConfirm();
    hideModal();
  };

  return (
    <div className="app-container">
      {/* History toggle button */}
      <button className="history-toggle" onClick={() => setShowHistory(true)}>
        History
      </button>

      {/* Sidebar */}
      <div className={`history-sidebar ${showHistory ? "open" : ""}`}>
        <div className="history-header">
          <button className="clear-btn" onClick={clearHistory}>
            Clear
          </button>
          <button className="close-btn" onClick={() => setShowHistory(false)}>
            ✕
          </button>
        </div>

        <div className="history-list">
          {history.length === 0 ? (
            <p className="empty">No shortened links yet</p>
          ) : (
            history.map((item, index) => (
              <div key={index} className="history-item">
                <p>
                  <strong>Original:</strong>{" "}
                  <a href={item.original} target="_blank" rel="noopener noreferrer">
                    {item.original}
                  </a>
                </p>
                <p>
                  <strong>Short:</strong>{" "}
                  <a href={item.shortActual} target="_blank" rel="noopener noreferrer">
                    {item.shortDisplay}
                  </a>
                </p>
                <div className="history-buttons">
                  <button onClick={() => handleCopy(item.shortDisplay)}>Copy</button>
                  <button onClick={() => handleDelete(index)}>Delete</button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Main card */}
      <div className="card">
        <h1>Short.ly - Short URL</h1>
        <p className="subtitle">
          Simple and fast URL shortener! Just paste your long link below and click
          “Shorten URL”.
        </p>

        <div className="input-section">
          <input
            type="text"
            placeholder="Enter the link here"
            value={longUrl}
            onChange={(e) => setLongUrl(e.target.value)}
            onKeyDown={handleKeyPress}
          />
          <button onClick={handleShorten}>Shorten URL</button>
        </div>

        {shortUrl && (
          <div className="result">
            <p>Shortened URL:</p>
            <a href={actualShortUrl} target="_blank" rel="noopener noreferrer">
              {shortUrl}
            </a>
            <button className="copy-btn" onClick={() => handleCopy(shortUrl)}>
              Copy to Clipboard
            </button>
          </div>
        )}
      </div>

      {/* Toast notification */}
      {toast && <div className="toast">{toast}</div>}

      {/* Modal */}
      {modal.show && (
        <div className="modal-backdrop">
          <div className="modal">
            <p>{modal.message}</p>
            {modal.onConfirm ? (
              <div className="modal-buttons">
                <button className="confirm-btn" onClick={confirmModal}>
                  Yes
                </button>
                <button className="cancel-btn" onClick={hideModal}>
                  No
                </button>
              </div>
            ) : (
              <div className="modal-buttons">
                <button className="confirm-btn" onClick={hideModal}>
                  OK
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;