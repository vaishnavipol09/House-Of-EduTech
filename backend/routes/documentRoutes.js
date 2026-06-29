const express = require("express");

const router = express.Router();

const authMiddleware = require("../middlewares/authMiddleware")
const allowRoles = require("../middlewares/roleMiddleware")


const {createDocument, getMyDocuments, updateDocument, addCollaborator, getVersions, getDocumentById, restoreVersion,} = require("../controllers/documentController");


router.post("/", authMiddleware, createDocument)

router.get("/", authMiddleware, getMyDocuments)

router.put("/:id", authMiddleware, allowRoles("owner", "editor"), updateDocument)

router.post("/:id/collaborators", authMiddleware, allowRoles("owner"), addCollaborator)

router.get("/:id/versions", authMiddleware, allowRoles("owner", "editor", "viewer"), getVersions)

router.get("/:id", authMiddleware, allowRoles("owner", "editor", "viewer"), getDocumentById)

router.put("/versions/:versionId/restore", authMiddleware, restoreVersion);

module.exports = router