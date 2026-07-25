import { SmartFetchBuilder, SmartFetch } from './src/index';

// Instanciación usando el Patrón Builder
const api = new SmartFetchBuilder()
  .setBaseURL('https://jsonplaceholder.typicode.com')
  .setTimeout(5000)
  .setRetries(2)
  .build();

async function obtenerUsuario() {
  console.log('Obteniendo usuario con async/await y el cliente creado con Builder...');
  try {
    const user = await api.get<{ id: number; name: string; email: string }>('/users/1');
    console.log('✅ Usuario obtenido exitosamente:', user.name);
  } catch (error: any) {
    console.error('❌ Error al obtener el usuario:', error.message);
  }
}

function crearPost() {
  console.log('\nCreando un nuevo post con promesas tradicionales...');
  const nuevoPost = {
    title: 'Mi proyecto SmartFetch',
    body: 'Probando el patrón Builder',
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

obtenerUsuario().then(() => crearPost());