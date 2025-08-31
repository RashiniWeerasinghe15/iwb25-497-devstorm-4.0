#!/bin/bash

# KindPaws Pet Adoption System - Integration Test Script
# This script tests the complete system integration

echo "🐾 KindPaws Pet Adoption System - Integration Test"
echo "=================================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
BACKEND_URL="http://localhost:8080"
FRONTEND_URL="http://localhost:5173"
API_URL="$BACKEND_URL/api"

# Test results
TESTS_PASSED=0
TESTS_FAILED=0

# Function to print test results
print_result() {
    if [ $1 -eq 0 ]; then
        echo -e "${GREEN}✓ PASS${NC}: $2"
        ((TESTS_PASSED++))
    else
        echo -e "${RED}✗ FAIL${NC}: $2"
        ((TESTS_FAILED++))
    fi
}

# Function to test HTTP endpoint
test_endpoint() {
    local url=$1
    local expected_status=$2
    local description=$3
    
    echo -e "${BLUE}Testing:${NC} $description"
    
    response=$(curl -s -o /dev/null -w "%{http_code}" "$url")
    
    if [ "$response" = "$expected_status" ]; then
        print_result 0 "$description"
    else
        print_result 1 "$description (Expected: $expected_status, Got: $response)"
    fi
}

# Function to test JSON endpoint
test_json_endpoint() {
    local url=$1
    local description=$2
    
    echo -e "${BLUE}Testing:${NC} $description"
    
    response=$(curl -s "$url")
    
    if echo "$response" | jq . >/dev/null 2>&1; then
        print_result 0 "$description"
    else
        print_result 1 "$description (Invalid JSON response)"
    fi
}

echo -e "\n${YELLOW}1. Testing Backend Services${NC}"
echo "----------------------------"

# Test backend health
test_json_endpoint "$API_URL/health" "Backend health check"

# Test pets endpoint
test_json_endpoint "$API_URL/pets" "Pets API endpoint"

# Test CORS headers
echo -e "${BLUE}Testing:${NC} CORS configuration"
cors_response=$(curl -s -H "Origin: $FRONTEND_URL" -H "Access-Control-Request-Method: GET" -H "Access-Control-Request-Headers: Content-Type" -X OPTIONS "$API_URL/pets" -I)

if echo "$cors_response" | grep -q "Access-Control-Allow-Origin"; then
    print_result 0 "CORS configuration"
else
    print_result 1 "CORS configuration (Missing CORS headers)"
fi

echo -e "\n${YELLOW}2. Testing Database Connection${NC}"
echo "--------------------------------"

# Test if backend can connect to database
echo -e "${BLUE}Testing:${NC} Database connection through API"
pets_response=$(curl -s "$API_URL/pets")

if echo "$pets_response" | jq . >/dev/null 2>&1; then
    if echo "$pets_response" | jq -e 'type == "array"' >/dev/null 2>&1; then
        print_result 0 "Database connection (pets endpoint returns array)"
    else
        print_result 1 "Database connection (pets endpoint doesn't return array)"
    fi
else
    print_result 1 "Database connection (invalid response from pets endpoint)"
fi

echo -e "\n${YELLOW}3. Testing Frontend Build${NC}"
echo "-------------------------"

# Check if frontend build directory exists
if [ -d "Pet-adoption-frontend/Pet-adoption-frontend/dist" ]; then
    print_result 0 "Frontend build directory exists"
    
    # Check if index.html exists
    if [ -f "Pet-adoption-frontend/Pet-adoption-frontend/dist/index.html" ]; then
        print_result 0 "Frontend index.html exists"
    else
        print_result 1 "Frontend index.html missing"
    fi
else
    print_result 1 "Frontend build directory missing (run 'npm run build')"
fi

# Check if frontend dev server is running
echo -e "${BLUE}Testing:${NC} Frontend dev server"
frontend_response=$(curl -s -o /dev/null -w "%{http_code}" "$FRONTEND_URL" 2>/dev/null)

if [ "$frontend_response" = "200" ]; then
    print_result 0 "Frontend dev server is running"
else
    print_result 1 "Frontend dev server not accessible (run 'npm run dev')"
fi

echo -e "\n${YELLOW}4. Testing API Endpoints${NC}"
echo "-------------------------"

# Test various API endpoints
endpoints=(
    "GET $API_URL/health 200"
    "GET $API_URL/pets 200"
    "GET $API_URL/success_stories 200"
    "GET $API_URL/pets/featured 200"
    "GET $API_URL/pets/urgent 200"
)

for endpoint in "${endpoints[@]}"; do
    read -r method url expected_status <<< "$endpoint"
    test_endpoint "$url" "$expected_status" "$method $url"
done

echo -e "\n${YELLOW}5. Testing Authentication Endpoints${NC}"
echo "------------------------------------"

# Test auth endpoints (these might return errors but should be accessible)
auth_endpoints=(
    "POST $API_URL/auth/register 400"  # 400 because no data sent
    "POST $API_URL/auth/login 400"     # 400 because no data sent
)

for endpoint in "${auth_endpoints[@]}"; do
    read -r method url expected_status <<< "$endpoint"
    test_endpoint "$url" "$expected_status" "$method $url (no data)"
done

echo -e "\n${YELLOW}6. Testing File Structure${NC}"
echo "--------------------------"

# Check important files exist
files=(
    "backend/main.bal"
    "backend/Ballerina.toml"
    "backend/comprehensive_supabase_schema.sql"
    "Pet-adoption-frontend/Pet-adoption-frontend/package.json"
    "Pet-adoption-frontend/Pet-adoption-frontend/src/App.jsx"
    "Pet-adoption-frontend/Pet-adoption-frontend/src/services/api.js"
    "Pet-adoption-frontend/Pet-adoption-frontend/src/context/AuthContext.jsx"
    "README.md"
    "supabase_setup.md"
    "DEPLOYMENT.md"
)

for file in "${files[@]}"; do
    if [ -f "$file" ]; then
        print_result 0 "File exists: $file"
    else
        print_result 1 "File missing: $file"
    fi
done

echo -e "\n${YELLOW}7. Testing Configuration${NC}"
echo "----------------------------"

# Check if backend has Supabase configuration
echo -e "${BLUE}Testing:${NC} Backend Supabase configuration"
if grep -q "supabase.co" backend/main.bal; then
    print_result 0 "Backend has Supabase URL configured"
else
    print_result 1 "Backend missing Supabase URL configuration"
fi

# Check if frontend has API configuration
echo -e "${BLUE}Testing:${NC} Frontend API configuration"
if grep -q "localhost:8080" Pet-adoption-frontend/Pet-adoption-frontend/src/services/api.js; then
    print_result 0 "Frontend has API URL configured"
else
    print_result 1 "Frontend missing API URL configuration"
fi

echo -e "\n${YELLOW}8. Performance Tests${NC}"
echo "--------------------"

# Test response times
echo -e "${BLUE}Testing:${NC} API response time"
start_time=$(date +%s%N)
curl -s "$API_URL/health" > /dev/null
end_time=$(date +%s%N)
response_time=$(( (end_time - start_time) / 1000000 )) # Convert to milliseconds

if [ $response_time -lt 1000 ]; then
    print_result 0 "API response time (${response_time}ms < 1000ms)"
else
    print_result 1 "API response time too slow (${response_time}ms >= 1000ms)"
fi

echo -e "\n${YELLOW}9. Security Tests${NC}"
echo "-----------------"

# Test if sensitive information is not exposed
echo -e "${BLUE}Testing:${NC} No sensitive data in health endpoint"
health_response=$(curl -s "$API_URL/health")

if echo "$health_response" | grep -qi "password\|secret\|key"; then
    print_result 1 "Health endpoint exposes sensitive information"
else
    print_result 0 "Health endpoint doesn't expose sensitive information"
fi

# Test HTTPS redirect (if applicable)
echo -e "${BLUE}Testing:${NC} Security headers"
security_headers=$(curl -s -I "$API_URL/health")

if echo "$security_headers" | grep -qi "content-type: application/json"; then
    print_result 0 "Proper content-type headers"
else
    print_result 1 "Missing proper content-type headers"
fi

echo -e "\n${YELLOW}10. Integration Tests${NC}"
echo "---------------------"

# Test if frontend can communicate with backend
echo -e "${BLUE}Testing:${NC} Frontend-Backend integration"
if command -v node >/dev/null 2>&1; then
    # Create a simple integration test
    cat > temp_integration_test.js << 'EOF'
const fetch = require('node-fetch');

async function testIntegration() {
    try {
        const response = await fetch('http://localhost:8080/api/health');
        const data = await response.json();
        
        if (data.status === 'ok') {
            console.log('PASS: Frontend can communicate with backend');
            process.exit(0);
        } else {
            console.log('FAIL: Backend returned unexpected response');
            process.exit(1);
        }
    } catch (error) {
        console.log('FAIL: Cannot connect to backend');
        process.exit(1);
    }
}

testIntegration();
EOF

    # Run the integration test
    if npm list node-fetch >/dev/null 2>&1 || npm install node-fetch >/dev/null 2>&1; then
        result=$(node temp_integration_test.js 2>&1)
        if echo "$result" | grep -q "PASS"; then
            print_result 0 "Frontend-Backend integration"
        else
            print_result 1 "Frontend-Backend integration"
        fi
    else
        print_result 1 "Frontend-Backend integration (node-fetch not available)"
    fi
    
    # Clean up
    rm -f temp_integration_test.js
else
    print_result 1 "Frontend-Backend integration (Node.js not available)"
fi

# Final Results
echo -e "\n${YELLOW}Test Results Summary${NC}"
echo "===================="
echo -e "Tests Passed: ${GREEN}$TESTS_PASSED${NC}"
echo -e "Tests Failed: ${RED}$TESTS_FAILED${NC}"
echo -e "Total Tests: $((TESTS_PASSED + TESTS_FAILED))"

if [ $TESTS_FAILED -eq 0 ]; then
    echo -e "\n${GREEN}🎉 All tests passed! Your system is ready.${NC}"
    exit 0
else
    echo -e "\n${RED}❌ Some tests failed. Please check the issues above.${NC}"
    
    echo -e "\n${YELLOW}Common Solutions:${NC}"
    echo "1. Make sure backend is running: cd backend && bal run"
    echo "2. Make sure frontend is running: cd Pet-adoption-frontend/Pet-adoption-frontend && npm run dev"
    echo "3. Check Supabase configuration in backend/main.bal"
    echo "4. Verify all dependencies are installed"
    echo "5. Check the setup guide in supabase_setup.md"
    
    exit 1
fi