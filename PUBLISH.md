# Guia de Publicação no NPM

## Pré-requisitos

1. Ter uma conta no npm (criar em https://www.npmjs.com/signup)
2. Ter o npm instalado (vem com Node.js)
3. Estar logado no npm via terminal

## Passos para Publicar

### 1. Login no npm
```bash
npm login
```
Digite seu username, password e email quando solicitado.

### 2. Verificar se está logado
```bash
npm whoami
```

### 3. Verificar se o nome do pacote está disponível
```bash
npm search city-polygon
```
Ou verifique diretamente em: https://www.npmjs.com/package/city-polygon

### 4. Testar localmente (opcional)
```bash
npm pack
```
Isso cria um arquivo `.tgz` que você pode testar localmente.

### 5. Publicar
```bash
npm publish
```

### 6. Verificar publicação
Acesse: https://www.npmjs.com/package/city-polygon

## Atualizar Versão

Para publicar uma nova versão:

1. Edite o `package.json` e incremente a versão (ex: 1.0.0 → 1.0.1)
2. Publique novamente:
```bash
npm publish
```

Ou use o comando para incrementar automaticamente:
```bash
npm version patch  # 1.0.0 → 1.0.1
npm version minor  # 1.0.0 → 1.1.0
npm version major  # 1.0.0 → 2.0.0
npm publish
```

## Instalação do Pacote

Após publicar, os usuários poderão instalar com:

```bash
npm install city-polygon
```

E usar no código:

```javascript
// CommonJS
const CityPolygonLib = require('city-polygon');

// ES6 Modules
import CityPolygonLib from 'city-polygon';
```

## Notas Importantes

- O nome do pacote é `city-polygon` (conforme definido no package.json)
- A versão inicial é `1.0.0`
- A licença é MIT
- O arquivo principal é `city-polygon-lib.js`
- Os arquivos HTML de exemplo não serão publicados (estão no .npmignore)

