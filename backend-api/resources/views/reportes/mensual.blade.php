<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <style>
        @page { margin: 30px 35px; }
        body { font-family: Helvetica, Arial, sans-serif; font-size: 10.5px; color: #1f2937; }

        .encabezado {
            display: table;
            width: 100%;
            border-bottom: 3px solid #1B3B6F;
            padding-bottom: 12px;
            margin-bottom: 18px;
        }
        .encabezado .logo-cell { display: table-cell; width: 60px; vertical-align: middle; }
        .encabezado .logo-cell img { width: 48px; height: 48px; }
        .encabezado .texto-cell { display: table-cell; vertical-align: middle; padding-left: 12px; }
        .encabezado h1 { font-size: 14px; margin: 0; color: #1B3B6F; }
        .encabezado p { font-size: 9.5px; margin: 2px 0 0; color: #6b7280; }

        .franja-titulo {
            background-color: #1B3B6F;
            color: #ffffff;
            padding: 8px 12px;
            font-size: 11px;
            font-weight: bold;
            border-radius: 3px;
            margin-bottom: 14px;
        }

        .info-reporte {
            display: table;
            width: 100%;
            margin-bottom: 14px;
        }
        .info-reporte .col { display: table-cell; width: 50%; font-size: 9.5px; color: #4b5563; }

        .resumen-box {
            background-color: #E8F4FA;
            border: 1px solid #cfe8f3;
            border-radius: 4px;
            padding: 8px 12px;
            margin-bottom: 14px;
            font-size: 10.5px;
        }
        .resumen-box strong { color: #1B3B6F; font-size: 13px; }

        table.datos { width: 100%; border-collapse: collapse; }
        table.datos thead th {
            background-color: #1B3B6F;
            color: #ffffff;
            padding: 6px 7px;
            text-align: left;
            font-size: 9px;
            text-transform: uppercase;
            letter-spacing: 0.3px;
        }
        table.datos tbody td {
            padding: 5px 7px;
            font-size: 9.3px;
            border-bottom: 1px solid #e5e7eb;
        }
        table.datos tbody tr:nth-child(even) { background-color: #f8fafc; }

        .firma-area {
            margin-top: 55px;
            display: table;
            width: 100%;
        }
        .firma-area .col { display: table-cell; width: 50%; text-align: center; }
        .firma-area .linea { border-top: 1px solid #1f2937; width: 200px; margin: 0 auto; padding-top: 5px; font-size: 9.5px; }

        .pie {
            position: fixed;
            bottom: -20px;
            left: 0; right: 0;
            text-align: center;
            font-size: 7.5px;
            color: #9ca3af;
            border-top: 1px solid #e5e7eb;
            padding-top: 5px;
        }
    </style>
</head>
<body>
    <div class="encabezado">
        <div class="logo-cell">
            @if($logoBase64)
                <img src="data:image/jpg;base64,{{ $logoBase64 }}">
            @endif
        </div>
        <div class="texto-cell">
            <h1>UGEL SANTA — Ministerio de Educación</h1>
            <p>Sistema de Información para la Gestión y Consulta de Actas de Estudio</p>
        </div>
    </div>

    <div class="franja-titulo">
        REPORTE MENSUAL DE ACTAS INDEXADAS — {{ strtoupper($nombreMes) }} {{ $anio }}
    </div>

    <div class="info-reporte">
        <div class="col">Generado por: <strong>{{ $generadoPor }}</strong></div>
        <div class="col" style="text-align: right;">Fecha de generación: {{ $fechaGeneracion }}</div>
    </div>

    <div class="resumen-box">
        Total de actas indexadas en el periodo: <strong>{{ $totalActas }}</strong>
    </div>

    <table class="datos">
        <thead>
            <tr>
                <th>Código Modular</th>
                <th>Institución Educativa</th>
                <th>Periodo</th>
                <th>Nivel</th>
                <th>Grado/Sección</th>
                <th>Indexado Por</th>
                <th>Fecha</th>
            </tr>
        </thead>
        <tbody>
            @forelse ($actas as $acta)
                <tr>
                    <td>{{ $acta->codigo_modular }}</td>
                    <td>{{ $acta->nombre_ie }}</td>
                    <td>{{ $acta->periodo_lectivo }}</td>
                    <td>{{ $acta->nivel_educativo->value }}</td>
                    <td>{{ $acta->grado }} - {{ $acta->seccion }}</td>
                    <td>{{ $acta->subidoPor?->name ?? 'Usuario eliminado' }}</td>
                    <td>{{ $acta->created_at->format('d/m/Y') }}</td>
                </tr>
            @empty
                <tr><td colspan="7" style="text-align:center; padding: 15px;">No se indexaron actas en este periodo.</td></tr>
            @endforelse
        </tbody>
    </table>

    <div class="firma-area">
        <div class="col">
            <div class="linea">Responsable de Archivo</div>
        </div>
        <div class="col">
            <div class="linea">Director(a) UGEL Santa</div>
        </div>
    </div>

    <div class="pie">
        Documento generado automáticamente por el Sistema de Gestión de Actas — UGEL Santa · {{ $fechaGeneracion }}
    </div>
</body>
</html>