import request from "supertest";
import { buildServer } from "../server";
import * as http from "../lib/http";
import * as cache from "../lib/cache";
import type { UpstreamCharacter, Character } from "../types";

// Mock dependencies
jest.mock("../lib/http");
jest.mock("../lib/cache");

const mockHttp = http as jest.Mocked<typeof http>;
const mockCache = cache as jest.Mocked<typeof cache>;

describe("Characters Routes", () => {
  const app = buildServer();

  const mockUpstreamCharacters: UpstreamCharacter[] = [
    {
      id: 1,
      firstName: "Jon",
      lastName: "Snow",
      fullName: "Jon Snow",
      title: "King in the North",
      family: "Stark",
      imageUrl: "https://example.com/jon.jpg",
      image: "jon.jpg",
    },
    {
      id: 2,
      firstName: "Daenerys",
      lastName: "Targaryen",
      fullName: "Daenerys Targaryen",
      title: "Mother of Dragons",
      family: "Targaryen",
      imageUrl: "https://example.com/daenerys.jpg",
      image: "daenerys.jpg",
    },
    {
      id: 3,
      firstName: "Tyrion",
      lastName: "Lannister",
      fullName: "Tyrion Lannister",
      title: "Hand of the Queen",
      family: "Lannister",
      imageUrl: "https://example.com/tyrion.jpg",
      image: "tyrion.jpg",
    },
  ];

  const expectedCharacters: Character[] = [
    {
      id: 1,
      name: "Jon Snow",
      title: "King in the North",
      family: "Stark",
      imageUrl: "https://example.com/jon.jpg",
    },
    {
      id: 2,
      name: "Daenerys Targaryen",
      title: "Mother of Dragons",
      family: "Targaryen",
      imageUrl: "https://example.com/daenerys.jpg",
    },
    {
      id: 3,
      name: "Tyrion Lannister",
      title: "Hand of the Queen",
      family: "Lannister",
      imageUrl: "https://example.com/tyrion.jpg",
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    // Default cache behavior - return undefined (cache miss)
    mockCache.cacheGet.mockResolvedValue(undefined);
    mockCache.cacheSet.mockResolvedValue();
  });

  describe("GET /characters", () => {
    it("should return all characters with default pagination", async () => {
      (mockHttp.http.get as jest.Mock).mockResolvedValue({
        data: mockUpstreamCharacters,
      });

      const response = await request(app).get("/characters").expect(200);

      expect(response.body).toEqual({
        ok: true,
        data: expectedCharacters,
      });

      expect(response.headers["x-total-count"]).toBe("3");
      expect(response.headers["x-page"]).toBe("1");
      expect(response.headers["x-page-size"]).toBe("24");

      expect(mockHttp.http.get).toHaveBeenCalledWith("/Characters");
      expect(mockCache.cacheSet).toHaveBeenCalled();
    });

    it("should return paginated characters", async () => {
      (mockHttp.http.get as jest.Mock).mockResolvedValue({
        data: mockUpstreamCharacters,
      });

      const response = await request(app)
        .get("/characters?page=2&pageSize=1")
        .expect(200);

      expect(response.body).toEqual({
        ok: true,
        data: [expectedCharacters[1]], // Second character on page 2
      });

      expect(response.headers["x-total-count"]).toBe("3");
      expect(response.headers["x-page"]).toBe("2");
      expect(response.headers["x-page-size"]).toBe("1");
    });

    it("should filter characters by query", async () => {
      (mockHttp.http.get as jest.Mock).mockResolvedValue({
        data: mockUpstreamCharacters,
      });

      const response = await request(app).get("/characters?q=jon").expect(200);

      expect(response.body).toEqual({
        ok: true,
        data: [expectedCharacters[0]], // Only Jon Snow
      });

      expect(response.headers["x-total-count"]).toBe("1");
    });

    it("should return cached data when available", async () => {
      const cacheKey = "allCharacters_page1_pageSize24_q";
      mockCache.cacheGet.mockResolvedValue(mockUpstreamCharacters);

      const response = await request(app).get("/characters").expect(200);

      expect(response.body).toEqual({
        ok: true,
        data: expectedCharacters,
      });

      expect(mockHttp.http.get).not.toHaveBeenCalled();
      expect(mockCache.cacheGet).toHaveBeenCalledWith(cacheKey);
    });

    it("should handle API errors gracefully", async () => {
      const apiError = new Error("API is down");
      (mockHttp.http.get as jest.Mock).mockRejectedValue(apiError);

      const response = await request(app).get("/characters").expect(502);

      expect(response.body).toBeDefined();
    });

    it("should enforce pagination limits", async () => {
      (mockHttp.http.get as jest.Mock).mockResolvedValue({
        data: mockUpstreamCharacters,
      });

      const response = await request(app)
        .get("/characters?page=0&pageSize=100")
        .expect(200);

      expect(response.headers["x-page"]).toBe("1"); // Min page is 1
      expect(response.headers["x-page-size"]).toBe("50"); // Max pageSize is 50
    });
  });

  describe("GET /characters/:id", () => {
    it("should return a specific character", async () => {
      (mockHttp.http.get as jest.Mock).mockResolvedValue({
        data: mockUpstreamCharacters[0],
      });

      const response = await request(app).get("/characters/1").expect(200);

      expect(response.body).toEqual({
        ok: true,
        data: expectedCharacters[0],
      });

      expect(mockHttp.http.get).toHaveBeenCalledWith("/Characters/1");
      expect(mockCache.cacheSet).toHaveBeenCalledWith(
        "character:1",
        mockUpstreamCharacters[0]
      );
    });

    it("should return cached character when available", async () => {
      mockCache.cacheGet.mockResolvedValue(mockUpstreamCharacters[0]);

      const response = await request(app).get("/characters/1").expect(200);

      expect(response.body).toEqual({
        ok: true,
        data: expectedCharacters[0],
      });

      expect(mockHttp.http.get).not.toHaveBeenCalled();
      expect(mockCache.cacheGet).toHaveBeenCalledWith("character:1");
    });

    it("should handle character not found", async () => {
      const notFoundError = new Error("Character not found");
      (mockHttp.http.get as jest.Mock).mockRejectedValue(notFoundError);

      await request(app).get("/characters/999").expect(502);
    });

    it("should normalize character data correctly", async () => {
      const upstreamCharacter: UpstreamCharacter = {
        id: 4,
        firstName: "Arya",
        lastName: "Stark",
        fullName: "", // Empty fullName to test fallback
        title: "", // Empty title
        family: "Stark",
        imageUrl: "",
        image: "arya.jpg",
      };

      (mockHttp.http.get as jest.Mock).mockResolvedValue({
        data: upstreamCharacter,
      });

      const response = await request(app).get("/characters/4").expect(200);

      expect(response.body).toEqual({
        ok: true,
        data: {
          id: 4,
          name: "Arya Stark", // Should fallback to firstName + lastName
          title: "", // Should handle empty title
          family: "Stark",
          imageUrl: "", // Should handle empty imageUrl
        },
      });
    });
  });

  describe("Character normalization", () => {
    it("should use fullName when available", async () => {
      const character: UpstreamCharacter = {
        id: 1,
        firstName: "Jon",
        lastName: "Snow",
        fullName: "Jon Snow, King in the North",
        title: "King in the North",
        family: "Stark",
        imageUrl: "test.jpg",
        image: "jon.jpg",
      };

      (mockHttp.http.get as jest.Mock).mockResolvedValue({ data: character });

      const response = await request(app).get("/characters/1").expect(200);

      expect(response.body.data.name).toBe("Jon Snow, King in the North");
    });

    it("should fallback to firstName + lastName when fullName is empty", async () => {
      const character: UpstreamCharacter = {
        id: 1,
        firstName: "Jon",
        lastName: "Snow",
        fullName: "",
        title: "King in the North",
        family: "Stark",
        imageUrl: "test.jpg",
        image: "jon.jpg",
      };

      (mockHttp.http.get as jest.Mock).mockResolvedValue({ data: character });

      const response = await request(app).get("/characters/1").expect(200);

      expect(response.body.data.name).toBe("Jon Snow");
    });

    it("should handle missing optional fields", async () => {
      const character = {
        id: 1,
        firstName: "Jon",
        lastName: "Snow",
      } as UpstreamCharacter;

      (mockHttp.http.get as jest.Mock).mockResolvedValue({ data: character });

      const response = await request(app).get("/characters/1").expect(200);

      expect(response.body.data).toEqual({
        id: 1,
        name: "Jon Snow",
        title: "",
        family: "",
        imageUrl: "",
      });
    });
  });
});
