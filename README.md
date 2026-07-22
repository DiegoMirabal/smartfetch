# SmartFetch - Proyecto Tópicos Especiales de Programación

# Cómo descargar la librería con NPM
Para instalar el paquete en tu proyecto, se ejecuta el siguiente comando en la terminal:

\`\`\`
npm install smartfetch
\`\`\`

# Cómo integrar en un proyecto
Para comenzar a usar la librería, debes importar la clase `SmartFetch` y crear una instancia. En el constructor le puedes pasar las configuraciones iniciales que necesites para tus peticiones.

\`\`\`typescript
import { SmartFetch } from 'smartfetch';

// Creas la instancia con la configuración por defecto
const api = new SmartFetch({
  baseURL: 'https://api.ejemplo.com',
  timeout: 5000, // Si el servidor no responde en 5000ms, cancela la petición
  retries: 2,    // Cantidad de reintentos si da error de red o error 5xx
});
\`\`\`

# Cómo hacer las distintas llamadas (Uso de la librería)

La librería soporta los métodos HTTP principales y puede usarse tanto con sintaxis `async/await` como con promesas tradicionales (`.then()` y `.catch()`).

# GET (Ejemplo con async/await)
\`\`\`typescript
async function buscarUsuario() {
  try {
    const data = await api.get('/users/1');
    console.log('Usuario:', data);
  } catch (error) {
    console.log('Ocurrió un error:', error.message);
  }
}
\`\`\`

# POST (Ejemplo con promesas)
\`\`\`typescript
function agregarPost() {
  const payload = { titulo: 'Prueba', contenido: 'Proyecto Tópicos' };
  
  api.post('/posts', payload)
    .then(respuesta => console.log('Guardado:', respuesta))
    .catch(error => console.log('Error al guardar:', error.message));
}
\`\`\`

# PUT, PATCH y DELETE
El resto de los métodos siguen la misma estructura:

\`\`\`typescript
// Actualizar todo el recurso (PUT)
await api.put('/users/1', { nombre: 'Diego' });

// Actualizar solo un campo (PATCH)
await api.patch('/users/1', { rol: 'admin' });

// Eliminar el recurso (DELETE)
await api.delete('/users/1');
\`\`\`