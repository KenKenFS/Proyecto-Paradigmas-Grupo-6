// TEMPORAL (Integrante 1): repositorio que guarda las tareas en memoria.
// Se usa cuando no hay .env.local con las llaves de Firebase (ver data/firebase.js).
// Tiene los mismos metodos que data/repositorio.js (Firestore).
// Ojo: al recargar la pagina se pierden los cambios (vuelven los datos de ejemplo).
//
// Integrante 2: igual que el repositorio de Firestore, todo dato que entra o sale
// pasa por las clases Tarea y Categoria, y se devuelve en el mismo orden
// (tareas por fecha de entrega y categorias por nombre). Asi el modo de prueba
// se comporta igual que la base de datos real.
import { categoriasEjemplo, crearTareasEjemplo } from './tareasEjemplo'
import { Tarea } from '../models/Tarea'
import { Categoria } from '../models/Categoria'

// Separa el id del resto de los datos, como un documento de Firestore.
function sinId({ id, ...datos }) {
  return [id, datos]
}

export function crearRepositorioMemoria(hoy) {
  let tareas = crearTareasEjemplo(hoy).map(sinId)
  let categorias = categoriasEjemplo.map(sinId)

  return {
    // ---------- Tareas ----------
    async obtenerTareas() {
      return tareas
        .map(([id, datos]) => Tarea.desdeFirestore(id, datos).aObjeto())
        .sort((a, b) => a.fechaEntrega.localeCompare(b.fechaEntrega))
    },
    async guardarTarea(datos) {
      const id = crypto.randomUUID()
      tareas = [...tareas, [id, new Tarea(datos).aFirestore()]]
      return id
    },
    async actualizarTarea(id, datos) {
      tareas = tareas.map((par) => (par[0] === id ? [id, new Tarea(datos).aFirestore()] : par))
    },
    async eliminarTarea(id) {
      tareas = tareas.filter(([idTarea]) => idTarea !== id)
    },

    // ---------- Categorias ----------
    async obtenerCategorias() {
      return categorias
        .map(([id, datos]) => Categoria.desdeFirestore(id, datos).aObjeto())
        .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
    },
    async guardarCategoria(datos) {
      const id = crypto.randomUUID()
      categorias = [...categorias, [id, new Categoria(datos).aFirestore()]]
      return id
    },
    async actualizarCategoria(id, datos) {
      categorias = categorias.map((par) => (par[0] === id ? [id, new Categoria(datos).aFirestore()] : par))
    },
    async eliminarCategoria(id) {
      categorias = categorias.filter(([idCategoria]) => idCategoria !== id)
    },
  }
}
