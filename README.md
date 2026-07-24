# ⏳ TempoUI

TempoUI es una aplicación web de productividad que implementa un temporizador Pomodoro personalizable. Está construida utilizando **Next.js 16 (App Router)**, **Tailwind CSS v4** y **Framer Motion / Motion 12**.

El sistema proporciona una interfaz inmersiva con tres temas visuales interactivos y persistencia de preferencias de usuario del lado del cliente.

---

## 🎨 Características Implementadas

*   **Temas Visuales:** Permite conmutar dinámicamente entre tres configuraciones de entorno:
    *   *Zen Ocean (`zen`):* Fondo relajante con círculos concéntricos animados (`Ripple.tsx`).
    *   *Enderman (`enderman`):* Fondo oscuro con un sistema de partículas flotantes interactivas (`Particles.tsx`).
    *   *Deep Galaxy (`galaxy`):* Fondo de constelaciones con lluvia de estrellas y cuadrícula de puntos (`Meteors.tsx` y `DotPattern.tsx`).
*   **Dock Navegable:** Un menú inferior flotante adaptado para conmutar temas y alternar el modo oscuro/claro de la interfaz.
*   **Persistencia de Sesión:** Zustand almacena y restaura de forma local (`localStorage`) la configuración del tema, modo oscuro y el tiempo establecido del temporizador entre recargas de página.
*   **Retroalimentación de Audio:** Emplea la librería `use-sound` para reproducir efectos auditivos en los clics e iniciar una alarma sonora (`alarm.mp3`) cuando el temporizador llega a cero.
*   **Puntero de Precisión:** Un cursor interactivo personalizado (`SmoothCursor.tsx`) que modifica su escala y ángulo de rotación basándose en la velocidad y vector del ratón físico.

---

## 🛠️ Stack Tecnológico

*   **Framework:** [Next.js 16](https://nextjs.org/) (App Router & React 19)
*   **Estilado:** [Tailwind CSS v4](https://tailwindcss.com/)
*   **Animaciones:** [Framer Motion / Motion 12](https://motion.dev/)
*   **Manejo de Estado:** [Zustand](https://github.com/pmndrs/zustand) con persistencia local
*   **Audio:** [use-sound](https://github.com/joshwcomeau/use-sound)
*   **Iconos:** [Lucide React](https://lucide.dev/)

---

## ⚙️ Instalación y Uso Local

### 1. Instalar dependencias
```bash
npm install
```

### 2. Ejecutar servidor de desarrollo
```bash
npm run dev
```
Abre [http://localhost:3000](http://localhost:3000) en el navegador para utilizar la aplicación.

---

## 📁 Estructura del Proyecto

*   **[src/app/](file:///c:/Users/Esteban/Desktop/proyectosT/tempoui/src/app/):** Enrutamiento e inicialización de la página principal.
*   **[src/components/features/](file:///c:/Users/Esteban/Desktop/proyectosT/tempoui/src/components/features/):** Componentes de negocio.
    *   `ThemeSelector.tsx`: Desplegable flotante para conmutación de temas.
    *   `TimerDisplay.tsx`: Lógica del Pomodoro, controles de ejecución y visualización de tiempo.
*   **[src/components/layout/](file:///c:/Users/Esteban/Desktop/proyectosT/tempoui/src/components/layout/):** Componentes estructurales.
    *   `BackgroundLayer.tsx`: Gestor dinámico de fondos temáticos con `AnimatePresence`.
    *   `NavigationDock.tsx`: Dock interactivo para modos e iconos.
*   **[src/components/ui/](file:///c:/Users/Esteban/Desktop/proyectosT/tempoui/src/components/ui/):** Componentes de interfaz atómicos (partículas, meteoros, cursor, dock).
*   **[src/store/](file:///c:/Users/Esteban/Desktop/proyectosT/tempoui/src/store/):**
    *   `useTimerStore.ts`: Almacén de Zustand con middleware de persistencia en `localStorage`.

---

## ⚠️ Limitaciones y Deuda Técnica Detectada

1.  **Controles del Dock Inactivos:** Los botones de volumen, notificaciones y ajustes dentro de [NavigationDock.tsx](file:///c:/Users/Esteban/Desktop/proyectosT/tempoui/src/components/layout/NavigationDock.tsx#L37-L52) carecen de manejadores de eventos o lógica, funcionando únicamente como iconos estáticos de maqueta (Mock UI).
2.  **Inconsistencia en Dependencias de Animación:** Se mezclan de forma aleatoria las importaciones de `"motion/react"` y `"framer-motion"` a lo largo de los componentes, cargando duplicidades de carga en el bundle.
3.  **Configuraciones de Tiempos Hardcodeadas:** Los modos de Focus (25m), Break Corto (5m) y Break Largo (15m) están definidos estáticamente en la UI de [TimerDisplay.tsx](file:///c:/Users/Esteban/Desktop/proyectosT/tempoui/src/components/features/TimerDisplay.tsx#L54), impidiendo que el usuario final los modifique desde los ajustes.
