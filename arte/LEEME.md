# Arte 3D de ORBI Nexus Serpent

Todo el arte de la portada, los modos y el ícono sale de este código: geometría propia, sin modelos ni imágenes de terceros. Se genera con Blender como módulo de Python.

    pip install bpy OpenEXR opencv-python-headless
    python3 vort.py
    python3 cover.py v 1 56 fondo,serpiente     # portada vertical, por capas
    python3 cover.py h 1 56 fondo,serpiente     # portada horizontal
    python3 modes.py 1 44 red_vital,assault,survival,vital_flow
    python3 pack.py                             # convierte a WebP en public/assets/shell

- `serp.py`: la serpiente blindada (`serpent`), el portal (`portal`), rocas, cielo y materiales.
- Para cambiar la pose basta con mover los puntos `pts`; el lomo y la cabeza se orientan solos.
