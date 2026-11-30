import {
  obtenerUsuariosRepo,
  obtenerUsuarioPorIdRepo,
  insertarUsuarioRepo,
  actualizarUsuarioRepo,
  eliminarUsuarioRepo,
} from "../repositories/usuariosRepository";

function validarDatosUsuario(nombre, edad) {
  const nombreLimpio = typeof nombre === "string" ? nombre.trim() : "";
  const edadNumero = Number(edad);

  if (!nombreLimpio) {
    throw new Error("El nombre del usuario es obligatorio.");
  }

  if (
    edad === "" ||
    edad === null ||
    edad === undefined ||
    !Number.isInteger(edadNumero) ||
    edadNumero <= 0 ||
    edadNumero > 130
  ) {
    throw new Error("Ingresa una edad válida (número entero mayor a 0).");
  }

  return { nombreLimpio, edadNumero };
}

export async function listarUsuariosService() {
  return await obtenerUsuariosRepo();
}

export async function obtenerUsuarioService(id) {
  const idNumero = Number(id);
  if (!Number.isInteger(idNumero) || idNumero <= 0) {
    throw new Error("ID de usuario no válido.");
  }
  return await obtenerUsuarioPorIdRepo(idNumero);
}

export async function crearUsuarioService(nombre, edad) {
  const { nombreLimpio, edadNumero } = validarDatosUsuario(nombre, edad);
  return await insertarUsuarioRepo(nombreLimpio, edadNumero);
}

export async function editarUsuarioService(id, nombre, edad) {
  const idNumero = Number(id);
  if (!Number.isInteger(idNumero) || idNumero <= 0) {
    throw new Error("ID de usuario no válido para actualizar.");
  }
  const { nombreLimpio, edadNumero } = validarDatosUsuario(nombre, edad);
  return await actualizarUsuarioRepo(idNumero, nombreLimpio, edadNumero);
}

export async function borrarUsuarioService(id) {
  const idNumero = Number(id);
  if (!Number.isInteger(idNumero) || idNumero <= 0) {
    throw new Error("ID de usuario no válido para eliminar.");
  }
  return await eliminarUsuarioRepo(idNumero);
}