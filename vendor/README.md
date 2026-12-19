# Bibliotecas y fuentes de terceros

Copiadas al repositorio para que el sitio no haga llamadas de red (regla 2
del encargo). Se cargan solo cuando el estudiante exporta el PDF de su
bitácora.

| Archivo | Origen | Versión | Licencia |
|:--|:--|:--|:--|
| `jspdf/jspdf.umd.min.js` | Paquete `jspdf` del registro de npm (`dist/jspdf.umd.min.js`) | 4.2.1 (integridad sha512 verificada contra el registro el 19-12-2026) | MIT, `jspdf/LICENSE` |
| `fuentes/NotoSans-Regular.ttf` | github.com/notofonts/notofonts.github.io, `fonts/NotoSans/hinted/ttf/` | 2.015 | SIL Open Font License 1.1, `fuentes/OFL.txt` |
| `fuentes/NotoSans-Regular.js` | El mismo .ttf en base64, para cargarlo también desde `file://` | — | La del .ttf |

SHA-256:

- `jspdf/jspdf.umd.min.js`: `e6551fcdc32f09d6853b2c5126d18d01d9447e0da618a41a11ebeee0f6c20d54`
- `fuentes/NotoSans-Regular.ttf`: `478c558ea716033cd60c03438f628dfa75694dcf6b5f6d505a2f05fd2b4f3823`

jsPDF trae código para abrir un PDF con un visor externo (`pdfobjectnewwindow`);
MercaLab no lo usa.
