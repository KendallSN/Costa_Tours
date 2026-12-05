# Pull Request

## Qué cambia

<!-- Una frase. Si el PR toca varias cosas, probablemente eran varios PRs. -->

## Por qué

<!-- El problema, el bug o el requisito. Enlace al issue si existe. -->

## Cómo probarlo

<!-- Pasos concretos. Comandos ejecutados y resultado observado. -->

```bash
npm run lint
npm run typecheck
npm run test
```

## Checklist

- [ ] El código compila (`npm run build`) y el lint pasa sin warnings.
- [ ] Agregué o actualicé las pruebas que cubren el cambio.
- [ ] No quemé datos: todo sale de la API / MongoDB.
- [ ] No agregué claves, tokens ni datos personales reales.
- [ ] Si toqué un endpoint, actualicé Swagger y `docs/API.md`.
- [ ] Si agregué una variable de entorno, está en `.env.example`, en el
      catálogo de `check:env` y en `docs/CONFIGURACION_EXTERNA.md`.
- [ ] Si cambié el modelo de datos, documenté el impacto en índices y datos existentes.
- [ ] La UI nueva es responsive (360 px) y navegable con teclado.
- [ ] El texto visible está en español; el código y los commits, en inglés.
