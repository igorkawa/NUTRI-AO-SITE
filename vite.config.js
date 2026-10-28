import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    host: true, // Libera o acesso via IP da rede local
    allowedHosts: true // Permite que links do Localtunnel acessem o servidor
  }
});
