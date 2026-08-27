import { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [email, setEmail] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [documentName, setDocumentName] = useState("");
  const [documentType, setDocumentType] = useState("");
  const [documents, setDocuments] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState("");
  const [editType, setEditType] = useState("");
  
  const detectDocumentType = (name) => {
  const lowerName = name.toLowerCase();

  if (
    lowerName.includes("marksheet") ||
    lowerName.includes("mark sheet") ||
    lowerName.includes("result")
  ) {
    return "Marksheet";
  }

  if (
    lowerName.includes("certificate") ||
    lowerName.includes("leaving") ||
    lowerName.includes("bonafide")
  ) {
    return "Certificate";
  }

  if (
    lowerName.includes("aadhaar") ||
    lowerName.includes("aadhar") ||
    lowerName.includes("pan card") ||
    lowerName.includes("passport")
  ) {
    return "Identity Document";
  }

  if (
    lowerName.includes("college id") ||
    lowerName.includes("student id") ||
    lowerName.includes("id card")
  ) {
    return "College ID";
  }

  if (
    lowerName.includes("fee") ||
    lowerName.includes("fees")
  ) {
    return "Fee Receipt";
  }

  if (
    lowerName.includes("admission") ||
    lowerName.includes("admission receipt")
  ) {
    return "Admission Document";
  }

  if (
    lowerName.includes("resume") ||
    lowerName.includes("cv")
  ) {
    return "Resume";
  }

  return "";
};

  const filteredDocuments = documents.filter(
  (document) =>
    document.documentName
      .toLowerCase()
      .includes(searchTerm.toLowerCase()) ||
    document.documentType
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
);

useEffect(() => {
  if (message) {
    const timer = setTimeout(() => {
      setMessage("");
    }, 1500);

    return () => clearTimeout(timer);
  }
}, [message]);

  const handleLogin = async (e) => {
    e.preventDefault();

    setIsLoggingIn(true);

    try {
      const response = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data = await response.json();

      if (response.ok) {
          console.log(data);
        localStorage.setItem("token", data.token);
        localStorage.setItem("userId", data.userId);

        setUserEmail(email);

        setIsLoggedIn(true);
        setMessage("Login successful!");
        fetchDocuments();
      } else {
        setMessage(data.message || "Login failed");
      }
    } catch (error) {
      setMessage("Cannot connect to server");
    } finally {
      setIsLoggingIn(false);
    }
  };

  const fetchDocuments = async () => {
  try {
    const token = localStorage.getItem("token");

    const response = await fetch("http://localhost:5000/api/documents", {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await response.json();

    if (response.ok) {
      setDocuments(data.documents);
    } else {
      setMessage(data.message || "Failed to fetch documents");
    }
  } catch (error) {
    setMessage("Cannot connect to server");
  }
};

const handleDelete = async (documentId) => {
  const confirmed = window.confirm(
  "Are you sure you want to delete this document?"
);

if (!confirmed) {
  return;
}
setDeletingId(documentId);

  const element = document.getElementById(`document-${documentId}`);

  if (element) {
    element.classList.add("deleting");
  }

  setTimeout(async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        `http://localhost:5000/api/documents/${documentId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (response.ok) {
        await fetchDocuments();
        setMessage("Document deleted successfully!");
      } else {
        setMessage(data.message || "Delete failed");
      }
    } catch (error) {
      setMessage("Cannot connect to server");
    } finally {
      setDeletingId(null);
    }
  }, 400);
};

const handleEdit = (document) => {
  setEditingId(document._id);
  setEditName(document.documentName);
  setEditType(document.documentType);
};

const handleUpdate = async (documentId) => {
  if (!editName.trim()) {
    setMessage("Document name cannot be empty");
    return;
  }

  if (!editType.trim()) {
    setMessage("Document type cannot be empty");
    return;
  }

  try {
    const token = localStorage.getItem("token");

    const response = await fetch(
      `http://localhost:5000/api/documents/${documentId}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          documentName: editName.trim(),
          documentType: editType.trim(),
        }),
      }
    );

    const data = await response.json();

    if (response.ok) {
      await fetchDocuments();

      setEditingId(null);
      setEditName("");
      setEditType("");

      setMessage("Document updated successfully!");
    } else {
      setMessage(data.message || "Update failed");
    }
  } catch (error) {
    setMessage("Cannot connect to server");
  }
};

const handleUpload = async (e) => {
  e.preventDefault();

  if (!documentName.trim()) {
  setMessage("Please enter a document name");
  return;
}

if (!documentType.trim()) {
  setMessage("Please enter a document type");
  return;
}

if (!selectedFile) {
  setMessage("Please select a file");
  return;
}

setIsUploading(true);

  try {
    const token = localStorage.getItem("token");

    const formData = new FormData();

    formData.append("document", selectedFile);
    formData.append("documentName", documentName);
    formData.append("documentType", documentType);

    const response = await fetch("http://localhost:5000/api/documents", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });

    const data = await response.json();

    if (response.ok) {

      setSelectedFile(null);
      setDocumentName("");
      setDocumentType("");

      await fetchDocuments();

      setMessage("Document uploaded successfully!");

    } else {
      setMessage(data.message || "Upload failed");
    }
  } catch (error) {
    setMessage("Cannot connect to server");
  } finally{
    setIsUploading(false);
  }
};

   return (
  <div className="app-container">
    {!isLoggedIn ? (
      <div className="login-page">
        <div className="login-card">
          <h1>Student Document Manager</h1>
          <p className="login-subtitle">
            Manage all your academic documents in one place
          </p>

          <form onSubmit={handleLogin} className="login-form">
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <button type="submit" disabled={isLoggingIn}>
                {isLoggingIn ? "Logging in..." : "Login"}
            </button>
          </form>

          {message && <p className="message">{message}</p>}
        </div>
      </div>
    ) : (
      <>
        <nav className="navbar">
          <h1>Student Document Manager</h1>

          <div className="navbar-right">
            <span style={{ display: "block", color: "white" }}>
  👤 {userEmail || "NO EMAIL"}
</span>

            <button
              className="logout-btn"
              onClick={() => {
                localStorage.removeItem("token");
                localStorage.removeItem("userId");
                setIsLoggedIn(false);
                setUserEmail("");
                setMessage("");
                setDocuments([]);
              }}
            >
              Logout
            </button>
          </div>
        </nav>

        <main className="main-content">
          <div className="welcome-section">
            <h2>Student Dashboard</h2>
            <p>Welcome! Manage your academic documents here.</p>
          </div>
          <div className="stats-container">
  <div className="stat-card">
    <h3>Total Documents</h3>
    <p>{documents.length}</p>
  </div>

  <div className="stat-card">
    <h3>Document Types</h3>
    <p>
      {new Set(documents.map((document) => document.documentType)).size}
    </p>
  </div>
</div>



          {message && <p className="message">{message}</p>}

          <div className="documents-section">
            <div className="documents-header">
              <h2>Upload Document</h2>
            </div>

            <form onSubmit={handleUpload} className="upload-form">
              <input
  type="text"
  placeholder="Document name"
  value={documentName}
  onChange={(e) => {
    const name = e.target.value;
    setDocumentName(name);

    const detectedType = detectDocumentType(name);

    if (detectedType) {
      setDocumentType(detectedType);
    }
  }}
/>

              <select
  value={documentType}
  onChange={(e) => setDocumentType(e.target.value)}
>
  <option value="">Select document type</option>
  <option value="Marksheet">Marksheet</option>
  <option value="Certificate">Certificate</option>
  <option value="Identity Document">Identity Document</option>
  <option value="College ID">College ID</option>
  <option value="Fee Receipt">Fee Receipt</option>
  <option value="Admission Document">Admission Document</option>
  <option value="Resume">Resume</option>
  <option value="Other">Other</option>
</select>

              <div className="file-upload">
                <label htmlFor="document-file">
                  Choose Document
                </label>

  <input
    id="document-file"
    type="file"
    accept=".pdf,.jpg,.jpeg,.png"
    onChange={(e) => setSelectedFile(e.target.files[0])}
  />

 {selectedFile && (
  <div className="selected-file">
    <span>Selected: {selectedFile.name}</span>

    <button
      type="button"
      className="remove-file-btn"
      onClick={() => setSelectedFile(null)}
    >
      Remove
    </button>
  </div>
)}

  <p className="file-hint">
  Accepted formats: PDF, JPG, JPEG, PNG
  </p>

</div>

              <button
  type="submit"
  className="add-document-btn"
  disabled={isUploading}
>
  {isUploading ? "Uploading..." : "Upload Document"}
</button>
            </form>
          </div>

          <div className="documents-section documents-list-section">
            <div className="documents-header">
  <h2>My Documents</h2>

  <span className="document-count">
  {filteredDocuments.length}{" "}
  {filteredDocuments.length === 1 ? "Document" : "Documents"}
</span>
</div>

<div className="search-container">
  <input
    type="text"
    placeholder="Search documents..."
    value={searchTerm}
    onChange={(e) => setSearchTerm(e.target.value)}
  />

  {searchTerm && (
    <button
      className="clear-search-btn"
      onClick={() => setSearchTerm("")}
    >
      ✕
    </button>
  )}
</div>

            {documents.length === 0 ? (
                <p className="empty-message">No documents found.</p>
              ) : filteredDocuments.length === 0 ? (
                <p className="empty-message">
                  No matching documents found.
                </p>
              ) : (
              <div className="document-list">
               {filteredDocuments.map((document) => (

                  <div className="document-item" id={`document-${document._id}`} key={document._id}>

                   <div className="document-info-wrapper">
                    <div className="document-icon">
    📄
                     </div>

                    <div className="document-info">
                {editingId === document._id ? (
    <>
      <input
        type="text"
        className="edit-input"
        value={editName}
        onChange={(e) => setEditName(e.target.value)}
      />

      <select
        className="edit-select"
        value={editType}
        onChange={(e) => setEditType(e.target.value)}
      >
        <option value="Marksheet">Marksheet</option>
        <option value="Certificate">Certificate</option>
        <option value="Identity Document">Identity Document</option>
        <option value="College ID">College ID</option>
        <option value="Fee Receipt">Fee Receipt</option>
        <option value="Admission Document">Admission Document</option>
        <option value="Resume">Resume</option>
        <option value="Other">Other</option>
      </select>
    </>
  ) : (
    <>
      <h3>{document.documentName}</h3>

      <span className="document-type">
        {document.documentType}
      </span>
      <span className="document-date">
      Uploaded:{" "}
  {document.createdAt
    ? new Date(document.createdAt).toLocaleDateString()
    : "Unknown"}
</span>

<span className="document-size">
  Size: {document.fileSize || "Unknown"}
</span>
    </>
  )}
</div>
                  </div>

                    <div className="document-actions">
                          <a
                            className="view-btn"
                            href={`http://localhost:5000${document.fileUrl}`}
                            target="_blank"
                            rel="noreferrer"
                          >
                              Open
                            </a>
 {editingId === document._id ? (
  <>
    <button
      type="button"
      className="save-btn"
      onClick={() => handleUpdate(document._id)}
    >
      Save
    </button>

    <button
      type="button"
      className="cancel-btn"
      onClick={() => {
        setEditingId(null);
        setEditName("");
        setEditType("");
      }}
    >
      Cancel
    </button>
  </>
) : (
  <button
    type="button"
    className="edit-btn"
    onClick={() => handleEdit(document)}
  >
    Edit
  </button>
)}

  <button
  className="delete-btn"
  onClick={() => handleDelete(document._id)}
  disabled={deletingId === document._id}
>
  {deletingId === document._id ? "Deleting..." : "Delete"}
</button>
</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </main>
      </>
    )}
  </div>
);
}
export default App;