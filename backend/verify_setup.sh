#!/bin/bash
echo "=========================================="
echo "🔍 Verifying Setup"
echo "=========================================="
echo ""

echo "1. Checking service account key..."
if [ -f "hirex-key.json" ]; then
    echo "   ✅ Key file exists"
    EMAIL=$(python3 -c "import json; f=open('hirex-key.json'); d=json.load(f); print(d['client_email'])" 2>/dev/null)
    echo "   Service Account: $EMAIL"
else
    echo "   ❌ Key file not found"
fi

echo ""
echo "2. Checking .env file..."
if grep -q "GOOGLE_APPLICATION_CREDENTIALS" .env; then
    echo "   ✅ Credentials path set in .env"
    grep "GOOGLE_APPLICATION_CREDENTIALS" .env
else
    echo "   ❌ Credentials not in .env"
fi

echo ""
echo "3. Testing Python import..."
python3 -c "from app.services.gemini_service import initialize_vertex_ai; initialize_vertex_ai(); print('   ✅ Vertex AI can initialize')" 2>&1 | grep -E "(✅|❌|Error)" || echo "   ⚠️  Check output above"

echo ""
echo "=========================================="
echo "📋 Next Steps:"
echo "=========================================="
echo "1. Verify billing is linked:"
echo "   https://console.cloud.google.com/billing/projects?project=multipurpose-chatbot"
echo ""
echo "2. Grant Vertex AI User role:"
echo "   https://console.cloud.google.com/iam-admin/iam?project=multipurpose-chatbot"
echo "   Find: hirex-service@multipurpose-chatbot.iam.gserviceaccount.com"
echo "   Add role: Vertex AI User"
echo ""
echo "3. Enable Vertex AI API:"
echo "   https://console.cloud.google.com/apis/library/aiplatform.googleapis.com?project=multipurpose-chatbot"
echo ""
echo "4. Wait 10-15 minutes, then restart server"
