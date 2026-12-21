# Ciphers

Banco de trabajo criptográfico 100% local en navegador que ejecuta 10 motores clásicos y bitwise en tiempo real de forma simultánea.

- Sitio en producción: https://ciphers.raggiodev.com
- Autor: [Raggiodev (Fernando Andres Raggio)](https://raggiodev.com)

## Arquitectura y privacidad

- **100% client-side en memoria:** todo el cifrado, descifrado y la síntesis de audio Morse se ejecutan localmente en el navegador.
- **Cero telemetría y cero backend:** política CSP estricta (`connect-src 'none'`) y encabezados de seguridad listos para Cloudflare Pages en `public/_headers`.
- **Sin persistencia de texto plano:** el contenido ingresado en `Entrada` nunca se guarda en disco ni en `localStorage`. Solo se almacenan preferencias de interfaz (tema, idioma y parámetros de los cifrados).
- **Interfaz bilingüe y doble tema:** español por defecto con selector `ES | EN` y temas `Oscuro` y `Claro` respetando `prefers-color-scheme`.

## Los 10 motores criptográficos

Organizados en 5 bloques temáticos de 2 paneles cada uno:

### 01. Desplazamiento y Rotación
1. **Caesar Cipher:** desplazamiento configurable de `1` a `25` (por defecto `3`) sobre letras ASCII módulo 26 y dígitos `0-9` módulo 10.
2. **ROT13+5 / ROT47:** rotación autoinversa alfanumérica (`ROT13+5`) o sobre los 94 caracteres ASCII imprimibles (`ROT47`).

### 02. Sustitución Matemática
3. **Atbash:** sustitución en espejo autoinversa para `A-Z`, `a-z` y `0-9`.
4. **Affine Cipher:** función lineal modular `(a * x + b) mod 26` con coprimos válidos de `26` y multiplicador invertible derivado módulo `10` para dígitos.

### 03. Polialfabéticos con Clave
5. **Vigenère Cipher:** desplazamiento polialfabético con clave configurable (por defecto `CLAVE`) sobre letras módulo 26 y dígitos módulo 10.
6. **Beaufort Cipher:** variante recíproca autoinversa con clave configurable (por defecto `ENIGMA`).

### 04. Transposición y Coordenadas
7. **Rail Fence:** transposición en zig-zag sobre `2` a `8` rieles (por defecto `3`) con reconstrucción matemática exacta al descifrar.
8. **Polybius Square 6x6:** cuadrícula alfanumérica `A-Z` y `0-9` en coordenadas `11` a `66`, con modo `Espaciado` o `Compacto`.

### 05. Señal y Flujo Bitwise
9. **Morse Code (ITU):** tabla completa ITU-R M.1677 (`A-Z`, `0-9` y puntuación estándar) con sintetizador offline de audio sinusoidal de 600 Hz mediante Web Audio API.
10. **XOR Stream (Hex):** XOR bit a bit sobre bytes UTF-8 con clave repetida (por defecto `KEY`) y salida hexadecimal en mayúsculas, con validación de entrada al descifrar.

## Desarrollo y verificación local

```powershell
npm install
npm run dev
```

Verificación de tipos, pruebas deterministas de los 10 cifrados y compilación de producción:

```powershell
npx tsc --noEmit; npm run test:ciphers; npm run build
```

Previsualización de la compilación de producción:

```powershell
npm run preview
```

---

Desarrollado por [Raggiodev (Fernando Andres Raggio)](https://raggiodev.com).
