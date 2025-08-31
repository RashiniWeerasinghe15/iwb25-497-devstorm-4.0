import ballerina/http;
import ballerina/log;

// =====================================================
// CONFIGURATION
// =====================================================

final string PROJECT_URL = "https://vwichnarzjavgarlftjj.supabase.co";
final string ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ3aWNobmFyemphdmdhcmxmdGpqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTU1NDA4OTAsImV4cCI6MjA3MTExNjg5MH0.fANKtPbVE7IvSdDUBY_L3RKev1WlLSM5gFn8Y0JGn24";

final http:Client supabaseClient = check new(PROJECT_URL);

final http:CorsConfig corsConfig = {
    allowOrigins: ["http://localhost:5173", "http://localhost:3000", "http://localhost:5174"],
    allowCredentials: true,
    allowHeaders: ["Content-Type", "Authorization", "apikey"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"]
};

// =====================================================
// MAIN API SERVICE
// =====================================================

@http:ServiceConfig {
    cors: corsConfig
}
service /api on new http:Listener(8080) {

    // =====================================================
    // UTILITY FUNCTIONS (ALL HELPERS INCLUDED)
    // =====================================================

    private function handleError(error e, string context = "An error occurred") returns http:Response {
        log:printError(context, e);
        http:Response res = new;
        res.statusCode = 500;
        res.setPayload({ message: e.message() });
        return res;
    }

    private function handleNotFoundError(string message) returns http:Response {
        http:Response res = new;
        res.statusCode = 404;
        res.setPayload({ message: message });
        return res;
    }

    private function handleBadRequestError(string message) returns http:Response {
        http:Response res = new;
        res.statusCode = 400;
        res.setPayload({ message: message });
        return res;
    }

    private function getSupabaseHeaders(string? authorization = ()) returns map<string|string[]> {
        map<string|string[]> headers = { "apikey": ANON_KEY };
        if authorization is string {
            headers["Authorization"] = authorization;
        }
        return headers;
    }

    // =====================================================
    // AUTHENTICATION ENDPOINTS
    // =====================================================

    resource function post auth/register(@http:Payload json payload) returns http:Response|error {
        http:Response|error res = supabaseClient->post("/auth/v1/signup", payload, headers = self.getSupabaseHeaders());
        
        // FIX: Use '&&' and perform type check before accessing fields.
        if res is http:Response && res.statusCode >= 400 {
            log:printWarn("Supabase registration failed", payload = check res.getJsonPayload());
        }
        return res is http:Response ? res : self.handleError(res);
    }

    resource function post auth/login(@http:Payload json payload) returns http:Response|error {
        http:Response|error res = supabaseClient->post("/auth/v1/token?grant_type=password", payload, headers = self.getSupabaseHeaders());
        
        // FIX: Use '&&' and perform type check before accessing fields.
        if res is http:Response && res.statusCode >= 400 {
            log:printWarn("Supabase login failed", payload = check res.getJsonPayload());
        }
        return res is http:Response ? res : self.handleError(res);
    }

    resource function post auth/logout(@http:Header string? authorization) returns http:Response|error {
        if authorization is string {
            http:Response|error res = supabaseClient->post("/auth/v1/logout", {}, headers = self.getSupabaseHeaders(authorization));
            if res is http:Response {
                http:Response successRes = new;
                successRes.statusCode = 204; // No Content
                return successRes;
            }
            return self.handleError(res);
        }
        http:Response noAuthRes = new;
        noAuthRes.statusCode = 204;
        return noAuthRes;
    }

    // =====================================================
    // PROFILE ENDPOINTS
    // =====================================================

    resource function get profiles/[string userId](@http:Header string? authorization) returns http:Response|error {
        do {
            string query = string `/rest/v1/profiles?id=eq.${userId}&select=*`;
            http:Response res = check supabaseClient->get(query, headers = self.getSupabaseHeaders(authorization));
            json payload = check res.getJsonPayload();
            if payload is json[] && payload.length() == 0 {
                return self.handleNotFoundError("Profile not found");
            }
            return res;
        } on fail var e {
            return self.handleError(e);
        }
    }

    // FIX: Changed from 'default' to 'patch' for clarity and REST best practices.
    resource function patch profiles/[string userId](@http:Payload json payload, @http:Header string? authorization) returns http:Response|error {
        do {
            string query = string `/rest/v1/profiles?id=eq.${userId}`;
            http:Response res = check supabaseClient->patch(query, payload, headers = self.getSupabaseHeaders(authorization));
            return res;
        } on fail var e {
            return self.handleError(e);
        }
    }

    // =====================================================
    // SHELTER APPLICATIONS ENDPOINTS
    // =====================================================

    resource function get shelter_applications() returns http:Response|error {
        do {
            http:Response res = check supabaseClient->get("/rest/v1/shelter_applications?select=*,profiles(*)");
            return res;
        } on fail var e {
            return self.handleError(e);
        }
    }

    resource function post shelter_applications(@http:Payload json payload) returns http:Response|error {
        do {
            map<json> shelterData = <map<json>>payload;
            if !shelterData.hasKey("user_id") || !shelterData.hasKey("shelter_name") {
                return self.handleBadRequestError("User ID and Shelter Name are required fields");
            }
            
            http:Response res = check supabaseClient->post("/rest/v1/shelter_applications", payload);
            return res;
        } on fail var e {
            return self.handleError(e);
        }
    }

    resource function put shelter_applications/[string id](@http:Payload json payload) returns http:Response|error {
        do {
            int appId = check int:fromString(id);
            http:Response checkRes = check supabaseClient->get(string `/rest/v1/shelter_applications?id=eq.${appId}&select=id`);
            json checkPayload = check checkRes.getJsonPayload();
            
            if checkPayload is json[] {
                if checkPayload.length() == 0 {
                    return self.handleNotFoundError("Shelter application not found");
                }
            }
            
            http:Response res = check supabaseClient->patch(string `/rest/v1/shelter_applications?id=eq.${appId}`, payload);
            return res;
        } on fail var e {
            return self.handleError(e);
        }
    }

    // =====================================================
    // PET IMAGES ENDPOINTS
    // =====================================================

    resource function get pet_images/pet/[string petId]() returns http:Response|error {
        do {
            int id = check int:fromString(petId);
            http:Response res = check supabaseClient->get(string `/rest/v1/pet_images?pet_id=eq.${id}&select=*&order=sort_order.asc`);
            return res;
        } on fail var e {
            return self.handleError(e);
        }
    }

    resource function post pet_images(@http:Payload json payload) returns http:Response|error {
        do {
            map<json> imageData = <map<json>>payload;
            if !imageData.hasKey("pet_id") || !imageData.hasKey("image_url") {
                return self.handleBadRequestError("Pet ID and Image URL are required fields");
            }
            
            http:Response res = check supabaseClient->post("/rest/v1/pet_images", payload);
            return res;
        } on fail var e {
            return self.handleError(e);
        }
    }

    resource function delete pet_images/[string id]() returns http:Response|error {
        do {
            int imageId = check int:fromString(id);
            http:Response checkRes = check supabaseClient->get(string `/rest/v1/pet_images?id=eq.${imageId}&select=id`);
            json checkPayload = check checkRes.getJsonPayload();
            
            if checkPayload is json[] {
                if checkPayload.length() == 0 {
                    return self.handleNotFoundError("Pet image not found");
                }
            }
            
            http:Response res = check supabaseClient->delete(string `/rest/v1/pet_images?id=eq.${imageId}`);
            return res;
        } on fail var e {
            return self.handleError(e);
        }
    }
}