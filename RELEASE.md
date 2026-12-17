# Cómo publicar el instalador en GitHub Releases

El instalador de Windows pesa unos 120 MB y GitHub no acepta archivos de más de 100 MB dentro del repositorio. Por eso `dist/` está en `.gitignore` y el `.exe` se publica aparte, en **Releases**, que admite archivos de hasta 2 GB.

## 1. Preparar la versión

Si es una versión nueva, cambia el número (por ejemplo, de 1.1.0 a 1.2.0):

```
npm version 1.2.0 --no-git-tag-version
```

Sube los cambios a GitHub:

```
git add -A
git commit -m "Version 1.2.0"
git push
```

## 2. Generar el instalador

```
npm install
npm run dist
```

El resultado aparece en `dist/` como `RaqUIa Setup <version>.exe`. Instálalo y ábrelo para comprobar que funciona antes de publicarlo.

## 3. Publicarlo en GitHub

1. Abre <https://github.com/Think1Neo/RaqUIa-editor/releases/new> con tu sesión iniciada.
2. En el selector de etiquetas (tag), escribe `v` y el número de versión, por ejemplo `v1.1.0`, y elige la opción de crear la etiqueta nueva. Deja `main` como rama de destino.
3. Escribe un título, por ejemplo `RaqUIa 1.1.0`, y describe las novedades.
4. Arrastra `RaqUIa Setup <version>.exe` a la zona de archivos adjuntos y espera a que termine de subir. No hace falta subir `win-unpacked/` ni los demás archivos de `dist/`.
5. Pulsa **Publish release**.

## 4. Compartirlo

La última versión publicada está siempre en:

<https://github.com/Think1Neo/RaqUIa-editor/releases/latest>

Si el repositorio es privado, solo podrán descargarla quienes tengan acceso a él.

## Problemas frecuentes

- **Windows muestra "Windows protegió su PC":** es normal, porque el instalador no tiene firma digital. Se continúa con **Más información** > **Ejecutar de todas formas**.
- **`git push` falla con "exceeds GitHub's file size limit of 100.00 MB":** se ha incluido un archivo grande en un commit. Comprueba que `dist/` y `node_modules/` siguen en `.gitignore`. Borrar el archivo en un commit posterior no basta: hay que quitarlo del commit que lo añadió.
- **El nombre del archivo cambia al subirlo:** GitHub sustituye los espacios por puntos. No afecta al instalador.
