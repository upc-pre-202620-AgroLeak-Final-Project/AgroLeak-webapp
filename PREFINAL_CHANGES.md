# AgroLeak Web — Cierre Pre-Final

Cambios aplicados para separar claramente la experiencia Web de la futura Mobile App:

- Credenciales demo actualizadas a `maestro@agroleak.local`.
- Producción apunta a `https://agroleak-backend.onrender.com`.
- Dispositivos: selección de sector por nombre/campo, sin UUID manual.
- Plagas: selección de sector legible y metadatos con nombres, sin IDs técnicos como información principal.
- Riego: los nodos `GATEWAY` también pueden actuar como nodo de control de válvula, alineado con el backend.
- Riego: `AUTO_SAFE` deja de ofrecerse como modo operativo; queda indicado únicamente como roadmap.
- Riego: un comando `PENDING` espera confirmación del nodo IoT; se retiraron botones de simulación manual de éxito/fallo de la UX principal.
- Dashboard: escenarios demo se movieron a una sección secundaria desplegable.
- Responsive web: conserva navegación lateral compacta; no imita la navegación inferior de la futura app móvil.
- Dataset/UX preparados para la demo pre-final de 5 sectores.

## Nota de verificación

La revisión estática del código fue completada. En el entorno de trabajo no fue posible instalar dependencias de npm dentro del límite disponible, por lo que el `ng build` final debe ejecutarse localmente con Node compatible con el proyecto (`>=20.19 <23`).


## Fix de compilación
- Corregido `SectorCatalogService`: la rama sin fundos ahora devuelve `FieldEntry[]` (no `SectorOption[]`), evitando el union type que rompía `ng build`.
