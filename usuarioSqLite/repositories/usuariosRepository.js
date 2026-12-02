import { getDatabase } from "../database/database";

export async function obtenerUsuariosRepo() {
  const db = await getDatabase();
  return await db.getAllAsync("SELECT id, nombre, edad FROM usuarios ORDER BY id DESC");
}

export async function obtenerUsuarioPorIdRepo(id) {
  const db = await getDatabase();
  return await db.getFirstAsync(
    "SELECT id, nombre, edad FROM usuarios WHERE id = ?",
    [id]
  );
}

export async function insertarUsuarioRepo(nombre, edad) {
  const db = await getDatabase();
  const result = await db.runAsync(
    "INSERT INTO usuarios (nombre, edad) VALUES (?, ?)",
    [nombre, edad]
  );
  return result.lastInsertRowId;
}

export async function actualizarUsuarioRepo(id, nombre, edad) {
  const db = await getDatabase();
  const result = await db.runAsync(
    "UPDATE usuarios SET nombre = ?, edad = ? WHERE id = ?",
    [nombre, edad, id]
  );
  return result.changes;
}

export async function eliminarUsuarioRepo(id) {
  const db = await getDatabase();
  const result = await db.runAsync(
    "DELETE FROM usuarios WHERE id = ?",
    [id]
  );
  return result.changes;
}
