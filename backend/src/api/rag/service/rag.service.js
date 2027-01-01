import { safeExecute } from "../../../../db/config.js";
import { NotFoundError } from "../../../utils/errors/index.js";

function mapDocumentRow(row) {
  return {
    document_id: row.document_id,
    title: row.title,
    mime_type: row.mime_type,
    byte_size: row.byte_size,
    status: row.status,
    error_message: row.error_message ?? null,
    created_at: row.created_at,
    updated_at: row.updated_at,
    user_id: row.user_id,
    storage_path: row.storage_path,
  };
}

export async function assertOwnedDocument(documentId, userId) {
  const rows = await safeExecute(
    "SELECT * FROM documents WHERE document_id = ? AND user_id = ?",
    [documentId, userId],
  );
  if (rows.length === 0) throw new NotFoundError("Document not found.");
  return rows[0];
}

export async function getDocumentMetaService(documentId, userId) {
  const doc = await assertOwnedDocument(documentId, userId);
  return mapDocumentRow(doc);
}
