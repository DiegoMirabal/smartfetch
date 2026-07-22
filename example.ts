import { SmartFetch } from './src/index';

// 1. Instanciamos nuestra librería con algo de configuración
const api = new SmartFetch({
  baseURL: 'https://jsonplaceholder.typicode.com',
  timeout: 5000, // 5 segundos
  retries: 2,    // 2 reintentos si falla la red o el servidor
});


// EJEMPLO 1: Usando async/await
async function obtenerUsuario() {
  console.log('Obteniendo usuario con async/await...');
  try {
    const user = await api.get<{ id: number; name: string; email: string }>('/users/1');
    console.log('✅ Usuario obtenido exitosamente:', user.name);
  } catch (error: any) {
    console.error('❌ Error al obtener el usuario:', error.message);
  }
}

// ==========================================
// EJEMPLO 2: Usando Promesas (.then / .catch)
// ==========================================
function crearPost() {
  console.log('\nCreando un nuevo post con promesas tradicionales...');
  const nuevoPost = {
    title: 'Mi proyecto SmartFetch',
    body: 'Probando mi nueva librería',
    userId: 1,
  };

  api.post<{ id: number }>('/posts', nuevoPost)
    .then((response) => {
      console.log('✅ Post creado con el ID:', response.id);
    })
    .catch((error: any) => {
      console.error('❌ Error al crear el post:', error.message);
    });
}

// Ejecutamos las funciones
obtenerUsuario().then(() => crearPost());