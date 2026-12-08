// Pruebas del repositorio en memoria (Integrante 2): debe comportarse igual
// que el de Firestore, pasando los datos por las clases Tarea y Categoria.
import { describe, it, expect, beforeEach } from 'vitest'
import { crearRepositorioMemoria } from '../data/repositorioMemoria'

describe('repositorio en memoria', () => {
  let repo
  beforeEach(() => {
    repo = crearRepositorioMemoria('2026-11-24')
  })

  it('devuelve las tareas ordenadas por fecha de entrega', async () => {
    const fechas = (await repo.obtenerTareas()).map((t) => t.fechaEntrega)
    expect(fechas).toEqual([...fechas].sort())
  })

  it('devuelve las categorías ordenadas por nombre', async () => {
    const nombres = (await repo.obtenerCategorias()).map((c) => c.nombre)
    expect(nombres).toEqual([...nombres].sort((a, b) => a.localeCompare(b, 'es')))
  })

  it('guarda la tarea con la forma de la clase Tarea (valores por defecto y sin id)', async () => {
    const id = await repo.guardarTarea({ id: 'ignorar', titulo: '  Nueva  ', fechaEntrega: '2026-11-30', prioridad: 'urgente', categoriaId: 'c1' })
    const guardada = (await repo.obtenerTareas()).find((t) => t.id === id)
    expect(guardada).toEqual({
      id,
      titulo: 'Nueva',
      descripcion: '',
      fechaEntrega: '2026-11-30',
      prioridad: 'media',
      estado: 'pendiente',
      categoriaId: 'c1',
    })
  })

  it('actualiza y elimina tareas', async () => {
    const id = await repo.guardarTarea({ titulo: 'A', fechaEntrega: '2026-11-30', categoriaId: 'c1' })
    await repo.actualizarTarea(id, { titulo: 'B', fechaEntrega: '2026-12-01', prioridad: 'alta', estado: 'completada', categoriaId: 'c2' })
    expect((await repo.obtenerTareas()).find((t) => t.id === id)).toMatchObject({ titulo: 'B', estado: 'completada', categoriaId: 'c2' })
    await repo.eliminarTarea(id)
    expect((await repo.obtenerTareas()).some((t) => t.id === id)).toBe(false)
  })

  it('guarda la categoría con la forma de la clase Categoria (color por defecto)', async () => {
    const id = await repo.guardarCategoria({ nombre: ' Deporte ', color: 'rojo' })
    const guardada = (await repo.obtenerCategorias()).find((c) => c.id === id)
    expect(guardada).toEqual({ id, nombre: 'Deporte', color: '#7d8da0' })
  })

  it('no comparte objetos internos: modificar lo leído no cambia el repositorio', async () => {
    const [primera] = await repo.obtenerTareas()
    primera.titulo = 'cambiado por fuera'
    const deNuevo = (await repo.obtenerTareas()).find((t) => t.id === primera.id)
    expect(deNuevo.titulo).not.toBe('cambiado por fuera')
  })
})
