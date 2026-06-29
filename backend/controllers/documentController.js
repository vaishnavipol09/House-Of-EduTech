const Document = require("../models/Document");
const User = require("../models/User");
const Version = require("../models/Version");

//Create Document
const createDocument = async (req, res) => {
  try {
    const { title } = req.body;

    if (!title) {
      return res.status(400).json({
        message: "Title is required",
      });
    }

    const document = await Document.create({
      title,
      collaborators: [
        {
          user: req.user.id,
          role: "owner",
        },
      ],
    });

    res.status(201).json(document);
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
};

// Get my documents
const getMyDocuments = async (req, res) => {
  try {
    const documents = await Document.find({
      "collaborators.user": req.user.id,
    }).sort({
      updatedAt: -1,
    });

    res.json(documents);
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
};

const updateDocument = async (req, res) => {
  try {
    const { content } = req.body;

    const document = req.document;

    // Save previous version
    await Version.create({
      document: document._id,
      content: document.content,
      versionNumber: document.version,
      createdBy: req.user.id,
    });

    document.content = content;

    document.version += 1;

    await document.save();

    res.json(document);
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
};

// Version
const getVersions = async (req, res) => {
  try {
    const versions = await Version.find({
      document: req.params.id,
    }).sort({
      createdAt: -1,
    });

    res.json(versions);
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Server Error",
    });
  }
};

// Add collaborator
const addCollaborator = async (req, res) => {
  try {
    const { email, role } = req.body;

    if (!email || !role) {
      return res.status(400).json({
        message: "Email and role are required",
      });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const document = req.document;

    const alreadyExists = document.collaborators.find(
      (c) => c.user.toString() === user._id.toString(),
    );

    if (alreadyExists) {
      return res.status(400).json({
        message: "User already added",
      });
    }

    document.collaborators.push({
      user: user._id,
      role,
    });

    await document.save();

    res.json({
      message: "Collaborator added successfully",
      document,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
};

// Get single document
const getDocumentById = async (req, res) => {
  try {
    const document = req.document;

    res.json(document);
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Server Error",
    });
  }
};

const restoreVersion = async (req, res) => {
  try {
    const { versionId } = req.params;

    const version = await Version.findById(versionId);

    if (!version) {
      return res.status(404).json({
        message: "Version not found",
      });
    }

    const document = await Document.findById(version.document);

    if (!document) {
      return res.status(404).json({
        message: "Document not found",
      });
    }

    // Current content save as new version
    await Version.create({
      document: document._id,
      content: document.content,
      versionNumber: document.version,
      createdBy: req.user.id,
    });

    // Restore old content
    document.content = version.content;
    document.version += 1;

    await document.save();

    res.json({
      message: "Version restored successfully",
      document,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
};

module.exports = { createDocument, getMyDocuments, updateDocument, addCollaborator, getVersions, getDocumentById, restoreVersion, };
