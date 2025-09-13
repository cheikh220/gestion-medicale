<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Confirmation de Paiement</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
        }
        .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 30px;
            text-align: center;
            border-radius: 10px 10px 0 0;
        }
        .content {
            background: #f8f9ff;
            padding: 30px;
            border-radius: 0 0 10px 10px;
        }
        .details-card {
            background: white;
            padding: 20px;
            border-radius: 8px;
            margin: 20px 0;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        .detail-item {
            display: flex;
            justify-content: space-between;
            margin-bottom: 10px;
            padding-bottom: 10px;
            border-bottom: 1px solid #eee;
        }
        .detail-item:last-child {
            border-bottom: none;
            margin-bottom: 0;
            padding-bottom: 0;
        }
        .amount {
            font-size: 1.2em;
            font-weight: bold;
            color: #28a745;
        }
        .thank-you {
            text-align: center;
            margin-top: 30px;
            padding-top: 20px;
            border-top: 2px solid #667eea;
        }
        .footer {
            text-align: center;
            margin-top: 30px;
            font-size: 0.9em;
            color: #666;
        }
    </style>
</head>
<body>
<div class="header">
    <h1>MediPlatform</h1>
    <h2>Confirmation de Paiement</h2>
</div>

<div class="content">
    <p>Bonjour <strong>{{ $rendezVous->patient->prenom }} {{ $rendezVous->patient->nom }}</strong>,</p>

    <p>Votre paiement pour le rendez-vous médical a été traité avec succès.</p>

    <div class="details-card">
        <h3>Détails de la transaction</h3>

        <div class="detail-item">
            <span>Référence transaction:</span>
            <strong>{{ $paymentDetails['transaction_id'] ?? $rendezVous->reference_paiement ?? 'N/A' }}</strong>
        </div>

        <div class="detail-item">
            <span>Date du paiement:</span>
            <span>{{ now()->format('d/m/Y à H:i') }}</span>
        </div>

        <div class="detail-item">
            <span>Montant payé:</span>
            <span class="amount">{{ $rendezVous->montant }} FCFA</span>
        </div>

        <div class="detail-item">
            <span>Méthode de paiement:</span>
            <span>Carte bancaire</span>
        </div>

        <div class="detail-item">
            <span>Statut:</span>
            <span style="color: #28a745; font-weight: bold;">PAYÉ</span>
        </div>
    </div>

    <div class="details-card">
        <h3>Détails du rendez-vous</h3>

        <div class="detail-item">
            <span>Médecin:</span>
            <span>Dr. {{ $rendezVous->medecin->user->prenom }} {{ $rendezVous->medecin->user->nom }}</span>
        </div>

        <div class="detail-item">
            <span>Spécialité:</span>
            <span>{{ $rendezVous->medecin->specialite->nom }}</span>
        </div>

        <div class="detail-item">
            <span>Date:</span>
            <span>{{ \Carbon\Carbon::parse($rendezVous->date_rdv)->format('d/m/Y') }}</span>
        </div>

        <div class="detail-item">
            <span>Heure:</span>
            <span>{{ $rendezVous->heure_rdv }}</span>
        </div>

        <div class="detail-item">
            <span>Lieu:</span>
            <span>{{ $rendezVous->medecin->adresse_cabinet }}, {{ $rendezVous->medecin->ville }}</span>
        </div>
    </div>

    <div class="thank-you">
        <h3>Merci pour votre confiance !</h3>
        <p>Votre rendez-vous est confirmé. Vous recevrez un rappel 24h avant la consultation.</p>
    </div>

    <div class="footer">
        <p>Ceci est un message automatique, merci de ne pas y répondre.</p>
        <p>MediPlatform &copy; {{ date('Y') }} - Tous droits réservés</p>
        <p>Email: support@mediplatform.com - Tél: +221 33 800 00 00</p>
    </div>
</div>
</body>
</html>
