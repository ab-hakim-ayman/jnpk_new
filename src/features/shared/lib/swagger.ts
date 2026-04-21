import swaggerJsdoc from "swagger-jsdoc";

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "JNPK API Documentation",
      version: "2.0.0",
      description: "Authentication, Users, and Profiles API for JNPK Project",
      contact: {
        name: "API Support",
        email: "support@jnpk.com",
      },
    },
    servers: [
      {
        url: "http://localhost:3000",
        description: "Development server",
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
      schemas: {
        // Auth schemas
        LoginRequest: {
          type: "object",
          required: ["email", "password"],
          properties: {
            email: {
              type: "string",
              format: "email",
              example: "admin@example.com",
            },
            password: {
              type: "string",
              format: "password",
              example: "password123",
            },
          },
        },
        RegisterRequest: {
          type: "object",
          required: ["email", "username", "password"],
          properties: {
            email: {
              type: "string",
              format: "email",
              example: "user@example.com",
            },
            username: {
              type: "string",
              example: "johndoe",
            },
            password: {
              type: "string",
              format: "password",
              example: "securepassword123",
            },
          },
        },
        AuthResponse: {
          type: "object",
          properties: {
            user: {
              $ref: "#/components/schemas/User",
            },
            access_token: {
              type: "string",
              example: "eyJhbGciOiJIUzI1NiIs...",
            },
            refresh_token: {
              type: "string",
              example: "eyJhbGciOiJIUzI1NiIs...",
            },
          },
        },
        RefreshTokenRequest: {
          type: "object",
          required: ["refresh_token"],
          properties: {
            refresh_token: {
              type: "string",
              example: "eyJhbGciOiJIUzI1NiIs...",
            },
          },
        },
        PasswordResetRequest: {
          type: "object",
          required: ["email"],
          properties: {
            email: {
              type: "string",
              format: "email",
              example: "user@example.com",
            },
          },
        },
        PasswordResetConfirmRequest: {
          type: "object",
          required: ["otp_code", "new_password"],
          properties: {
            otp_code: {
              type: "string",
              example: "123456",
            },
            new_password: {
              type: "string",
              format: "password",
              example: "newpassword123",
            },
          },
        },
        PasswordChangeRequest: {
          type: "object",
          required: ["old_password", "new_password"],
          properties: {
            old_password: {
              type: "string",
              format: "password",
              example: "oldpassword123",
            },
            new_password: {
              type: "string",
              format: "password",
              example: "newpassword123",
            },
          },
        },
        PasswordCheckRequest: {
          type: "object",
          required: ["password"],
          properties: {
            password: {
              type: "string",
              format: "password",
              example: "currentpassword123",
            },
          },
        },
        EmailVerificationRequest: {
          type: "object",
          required: ["email"],
          properties: {
            email: {
              type: "string",
              format: "email",
              example: "user@example.com",
            },
          },
        },
        EmailVerificationConfirmRequest: {
          type: "object",
          required: ["otp_code"],
          properties: {
            otp_code: {
              type: "string",
              example: "123456",
            },
          },
        },
        EmailChangeRequest: {
          type: "object",
          required: ["new_email"],
          properties: {
            new_email: {
              type: "string",
              format: "email",
              example: "newemail@example.com",
            },
          },
        },
        PhoneVerificationRequest: {
          type: "object",
          required: ["phone"],
          properties: {
            phone: {
              type: "string",
              example: "+1234567890",
            },
          },
        },
        PhoneVerificationConfirmRequest: {
          type: "object",
          required: ["otp_code"],
          properties: {
            otp_code: {
              type: "string",
              example: "123456",
            },
          },
        },
        PhoneChangeRequest: {
          type: "object",
          required: ["new_phone"],
          properties: {
            new_phone: {
              type: "string",
              example: "+0987654321",
            },
          },
        },
        OTPRequest: {
          type: "object",
          required: ["otp_type"],
          properties: {
            otp_type: {
              type: "string",
              enum: ["email", "phone", "generic"],
              example: "email",
            },
          },
        },
        OTPVerifyRequest: {
          type: "object",
          required: ["otp_type", "otp_code"],
          properties: {
            otp_type: {
              type: "string",
              enum: ["email", "phone", "generic"],
              example: "email",
            },
            otp_code: {
              type: "string",
              example: "123456",
            },
          },
        },
        MFAEnableRequest: {
          type: "object",
          required: ["factor_type"],
          properties: {
            factor_type: {
              type: "string",
              enum: ["google_authenticator", "sms", "email"],
              example: "google_authenticator",
            },
          },
        },
        MFAVerifyRequest: {
          type: "object",
          required: ["factor_type", "code"],
          properties: {
            factor_type: {
              type: "string",
              enum: ["google_authenticator", "sms", "email"],
              example: "google_authenticator",
            },
            code: {
              type: "string",
              example: "123456",
            },
          },
        },
        MFADisableRequest: {
          type: "object",
          required: ["factor_type", "code"],
          properties: {
            factor_type: {
              type: "string",
              enum: ["google_authenticator", "sms", "email"],
              example: "google_authenticator",
            },
            code: {
              type: "string",
              example: "123456",
            },
          },
        },
        ReactivationRequest: {
          type: "object",
          required: ["email"],
          properties: {
            email: {
              type: "string",
              format: "email",
              example: "user@example.com",
            },
          },
        },
        ReactivationConfirmRequest: {
          type: "object",
          required: ["email", "otp_code"],
          properties: {
            email: {
              type: "string",
              format: "email",
              example: "user@example.com",
            },
            otp_code: {
              type: "string",
              example: "123456",
            },
          },
        },
        // User schemas
        User: {
          type: "object",
          properties: {
            id: {
              type: "string",
              format: "uuid",
              example: "550e8400-e29b-41d4-a716-446655440000",
            },
            email: {
              type: "string",
              format: "email",
              example: "user@example.com",
            },
            username: {
              type: "string",
              example: "johndoe",
            },
            role: {
              type: "string",
              enum: ["user", "moderator", "admin"],
              example: "user",
            },
            status: {
              type: "string",
              enum: ["active", "inactive", "suspended", "archived"],
              example: "active",
            },
            is_active: {
              type: "boolean",
              example: true,
            },
            is_email_verified: {
              type: "boolean",
              example: false,
            },
            is_phone_verified: {
              type: "boolean",
              example: false,
            },
            is_mfa_enabled: {
              type: "boolean",
              example: false,
            },
            secondary_email: {
              type: "string",
              format: "email",
              nullable: true,
              example: "alt@example.com",
            },
            phone: {
              type: "string",
              nullable: true,
              example: "+1234567890",
            },
            created_at: {
              type: "string",
              format: "date-time",
            },
            updated_at: {
              type: "string",
              format: "date-time",
            },
          },
        },
        CreateUserRequest: {
          type: "object",
          required: ["email", "username", "password"],
          properties: {
            email: {
              type: "string",
              format: "email",
              example: "user@example.com",
            },
            username: {
              type: "string",
              example: "johndoe",
            },
            password: {
              type: "string",
              format: "password",
              example: "securepassword123",
            },
            secondary_email: {
              type: "string",
              format: "email",
              example: "alt@example.com",
            },
            phone: {
              type: "string",
              example: "+1234567890",
            },
            role: {
              type: "string",
              enum: ["user", "moderator", "admin"],
              default: "user",
              example: "user",
            },
            status: {
              type: "string",
              enum: ["active", "inactive", "suspended"],
              default: "active",
              example: "active",
            },
            is_active: {
              type: "boolean",
              default: true,
              example: true,
            },
          },
        },
        UpdateUserRequest: {
          type: "object",
          properties: {
            email: {
              type: "string",
              format: "email",
              example: "user@example.com",
            },
            username: {
              type: "string",
              example: "johndoe",
            },
            password: {
              type: "string",
              format: "password",
              example: "securepassword123",
            },
            secondary_email: {
              type: "string",
              format: "email",
              example: "alt@example.com",
            },
            phone: {
              type: "string",
              example: "+1234567890",
            },
            role: {
              type: "string",
              enum: ["user", "moderator", "admin"],
              example: "admin",
            },
            status: {
              type: "string",
              enum: ["active", "inactive", "suspended"],
              example: "active",
            },
            is_active: {
              type: "boolean",
              example: true,
            },
          },
        },
        PartialUpdateUserRequest: {
          type: "object",
          properties: {
            username: {
              type: "string",
              example: "johndoe",
            },
            secondary_email: {
              type: "string",
              format: "email",
              example: "alt@example.com",
            },
            phone: {
              type: "string",
              example: "+1234567890",
            },
            role: {
              type: "string",
              enum: ["user", "moderator", "admin"],
              example: "moderator",
            },
            status: {
              type: "string",
              enum: ["active", "inactive", "suspended"],
              example: "active",
            },
            is_active: {
              type: "boolean",
              example: true,
            },
            archived_reason: {
              type: "string",
              example: "User requested restoration",
            },
          },
        },
        RoleUpdateRequest: {
          type: "object",
          required: ["role"],
          properties: {
            role: {
              type: "string",
              enum: ["user", "moderator", "admin"],
              example: "admin",
            },
          },
        },
        UserIdentityUpdateRequest: {
          type: "object",
          properties: {
            username: {
              type: "string",
              example: "johndoe",
            },
            secondary_email: {
              type: "string",
              format: "email",
              example: "alt@example.com",
            },
            phone: {
              type: "string",
              example: "+1234567890",
            },
          },
        },
        // Profile schemas
        Profile: {
          type: "object",
          properties: {
            id: {
              type: "string",
              format: "uuid",
              example: "550e8400-e29b-41d4-a716-446655440000",
            },
            user_id: {
              type: "string",
              format: "uuid",
              example: "550e8400-e29b-41d4-a716-446655440000",
            },
            bio: {
              type: "string",
              nullable: true,
              example: "Hello, I'm a developer",
            },
            website: {
              type: "string",
              nullable: true,
              format: "uri",
              example: "https://example.com",
            },
            country: {
              type: "string",
              nullable: true,
              example: "Bangladesh",
            },
            city: {
              type: "string",
              nullable: true,
              example: "Dhaka",
            },
            avatar: {
              type: "string",
              nullable: true,
              format: "uri",
              example: "/avatars/user.jpg",
            },
            cover: {
              type: "string",
              nullable: true,
              format: "uri",
              example: "/covers/cover.jpg",
            },
            visibility: {
              type: "string",
              enum: ["public", "private", "friends"],
              default: "public",
              example: "public",
            },
            is_verified: {
              type: "boolean",
              default: false,
              example: false,
            },
            verification_note: {
              type: "string",
              nullable: true,
              example: "Documents verified successfully",
            },
            admin_notes: {
              type: "string",
              nullable: true,
              example: "VIP user, handle with care",
            },
            social_links: {
              type: "object",
              nullable: true,
              properties: {
                twitter: {
                  type: "string",
                  format: "uri",
                },
                linkedin: {
                  type: "string",
                  format: "uri",
                },
                github: {
                  type: "string",
                  format: "uri",
                },
                facebook: {
                  type: "string",
                  format: "uri",
                },
              },
            },
            created_at: {
              type: "string",
              format: "date-time",
            },
            updated_at: {
              type: "string",
              format: "date-time",
            },
          },
        },
        UpdateProfileRequest: {
          type: "object",
          properties: {
            bio: {
              type: "string",
              example: "Hello, I'm a developer",
            },
            website: {
              type: "string",
              format: "uri",
              example: "https://example.com",
            },
            country: {
              type: "string",
              example: "Bangladesh",
            },
            city: {
              type: "string",
              example: "Dhaka",
            },
            visibility: {
              type: "string",
              enum: ["public", "private", "friends"],
              example: "public",
            },
          },
        },
        SocialLinksUpdateRequest: {
          type: "object",
          properties: {
            social_links_json: {
              type: "object",
              properties: {
                twitter: {
                  type: "string",
                  format: "uri",
                  example: "https://twitter.com/user",
                },
                linkedin: {
                  type: "string",
                  format: "uri",
                  example: "https://linkedin.com/in/user",
                },
                github: {
                  type: "string",
                  format: "uri",
                  example: "https://github.com/user",
                },
                facebook: {
                  type: "string",
                  format: "uri",
                  example: "https://facebook.com/user",
                },
              },
            },
          },
        },
        ProfileVerifyRequest: {
          type: "object",
          required: ["is_verified"],
          properties: {
            is_verified: {
              type: "boolean",
              example: true,
            },
            verification_note: {
              type: "string",
              example: "Documents verified successfully",
            },
          },
        },
        ProfileNotesRequest: {
          type: "object",
          required: ["admin_notes"],
          properties: {
            admin_notes: {
              type: "string",
              example: "VIP user, handle with care",
            },
          },
        },
        // Session schemas
        Session: {
          type: "object",
          properties: {
            id: {
              type: "string",
              format: "uuid",
              example: "550e8400-e29b-41d4-a716-446655440000",
            },
            user_id: {
              type: "string",
              format: "uuid",
              example: "550e8400-e29b-41d4-a716-446655440000",
            },
            device_info: {
              type: "string",
              nullable: true,
              example: "Chrome on Windows",
            },
            ip_address: {
              type: "string",
              nullable: true,
              example: "192.168.1.1",
            },
            is_current: {
              type: "boolean",
              example: true,
            },
            expires_at: {
              type: "string",
              format: "date-time",
            },
            created_at: {
              type: "string",
              format: "date-time",
            },
          },
        },
        RevokeSessionRequest: {
          type: "object",
          properties: {
            keep_current: {
              type: "boolean",
              default: false,
              example: false,
            },
          },
        },
        // Error schema
        Error: {
          type: "object",
          properties: {
            error: {
              type: "string",
              example: "An error occurred",
            },
            message: {
              type: "string",
              example: "Detailed error message",
            },
          },
        },
      },
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
  },
  apis: ["./src/app/api/v2/**/route.ts"],
};

export const swaggerSpec = swaggerJsdoc(options);
