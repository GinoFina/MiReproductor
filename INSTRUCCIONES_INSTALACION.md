# Guía de Instalación y Configuración del Proyecto (MiReproductor)

Este documento detalla los pasos exactos para configurar el entorno de desarrollo desde cero en una computadora nueva, descargar el código desde GitHub y compilar la aplicación para instalarla en tu dispositivo móvil.

---

## 1. Requisitos Previos (Software a instalar)

Antes de descargar el código, necesitas instalar las siguientes herramientas en tu nueva computadora:

1. **Node.js**: Entorno de ejecución para JavaScript.
   - Descarga la versión **LTS (Long Term Support)** desde [nodejs.org](https://nodejs.org/).
   - Al instalar, asegúrate de dejar marcada la opción que agrega Node al "PATH".

2. **Git**: Sistema de control de versiones (para descargar tu código de GitHub).
   - Descarga e instala desde [git-scm.com](https://git-scm.com/).

3. **Java Development Kit (JDK)**: Necesario para compilar aplicaciones Android.
   - Expo recomienda **JDK 17**. Puedes descargarlo usando una distribución como [Eclipse Temurin (Adoptium)](https://adoptium.net/es/) o Microsoft JDK.
   - Asegúrate de que las variables de entorno de Java (`JAVA_HOME`) queden configuradas tras la instalación.

4. **Android Studio**: Provee el SDK de Android necesario para construir la aplicación localmente.
   - Descárgalo desde [developer.android.com/studio](https://developer.android.com/studio).
   - Durante la instalación, asegúrate de instalar el **Android SDK**, **Android SDK Platform** y el **Android Virtual Device** (si quieres usar emuladores).
   - **IMPORTANTE:** Debes configurar la variable de entorno `ANDROID_HOME` en Windows. 
     - La ruta suele ser: `C:\Users\TU_USUARIO\AppData\Local\Android\Sdk`
     - También debes agregar al `PATH` las carpetas: `%ANDROID_HOME%\platform-tools` y `%ANDROID_HOME%\cmdline-tools\latest\bin`.

---

## 2. Descargar y Preparar el Proyecto

Una vez que tengas todo el software anterior instalado, abre una terminal (Símbolo del sistema, PowerShell o Git Bash) y sigue estos pasos:

### Paso A: Clonar el repositorio
Descarga tu código desde GitHub usando tu enlace (reemplaza `TU_USUARIO` y `TU_REPO` por los reales):
```bash
git clone https://github.com/TU_USUARIO/TU_REPO.git
```

### Paso B: Entrar a la carpeta del proyecto
```bash
cd TU_REPO
```

### Paso C: Instalar las dependencias de la aplicación
Ejecuta el siguiente comando para descargar todas las librerías necesarias (Expo, React Navigation, Track Player, etc.):
```bash
npm install
```

---

## 3. Preparar el Teléfono Celular

Para instalar la aplicación directamente en tu teléfono a través del cable USB:

1. Ve a los **Ajustes** de tu teléfono.
2. Busca **Acerca del teléfono** y toca 7 veces seguidas donde dice **"Número de compilación"** o **"Versión de MIUI/OS"** hasta que te diga que "Ya eres un desarrollador".
3. Vuelve atrás, entra a las **Opciones de Desarrollador** (suele estar en Ajustes Adicionales o Sistema).
4. Activa la opción **Depuración USB** (USB Debugging).
5. Conecta tu teléfono a la computadora con el cable USB. Si en la pantalla del celular te pide permiso para confiar en la computadora, acepta.

---

## 4. Compilar e Instalar la Aplicación

Con el teléfono conectado y desbloqueado, abre la terminal dentro de la carpeta de tu proyecto.

### Para instalar la versión de Producción (Release)
Esta es la versión final, rápida y optimizada, idéntica a la que usas normalmente:
```bash
npx expo run:android --variant release
```
*La primera vez que corras este comando en una computadora nueva, puede tardar bastante (10-20 minutos) porque descargará dependencias de Gradle y compilará todo el motor de React Native desde cero.*

### Para trabajar en el código (Modo Desarrollo / Debug)
Si algún día quieres hacer cambios en el código y verlos en tiempo real en tu celular:
```bash
npx expo run:android
```
Esto instalará una versión de desarrollo en tu teléfono y levantará el servidor "Metro Bundler" que sincroniza tus cambios.

---

## Posibles Problemas y Soluciones

* **Error "Command not found: npm" o "node"**: Node.js no se instaló correctamente o necesitas reiniciar la terminal/computadora para que reconozca las variables de entorno.
* **Error relacionado con `ANDROID_HOME` o `java`**: Revisa que instalaste el JDK 17 y Android Studio, y que configuraste correctamente las variables de entorno en Windows.
* **El teléfono no es detectado**: Escribe `adb devices` en la terminal. Si la lista aparece vacía o dice "unauthorized", desconecta y vuelve a conectar el cable USB, y asegúrate de aceptar el cartel de depuración USB en la pantalla del teléfono.
* **Error limpiando caché**: Si alguna vez la app no quiere compilar por un error extraño, borra la carpeta `android` y vuelve a correr `npx expo run:android` para que Expo la regenere limpia.
