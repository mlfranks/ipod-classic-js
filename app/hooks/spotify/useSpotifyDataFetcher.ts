import { useCallback } from "react";

import { useSpotifySDK } from "@/hooks";
import { getArtistSortMode } from "@/utils/artistSort";
import * as ConversionUtils from "@/utils/conversion";
import { spotifyApi } from "@/utils/spotifyApi";

/**
 * Spotify errors out if you pass it a value of 0 for the `after` query param.
 * This function safely parses the `after` query param and returns `undefined` if it's 0.
 */
const safeParseAfter = (after: string | undefined) =>
  !after || after === "0" ? undefined : after;

const useSpotifyDataFetcher = () => {
  const { accessToken, refreshAccessToken } = useSpotifySDK();

  const fetchAlbums = useCallback(
    async ({ pageParam, limit }: MediaApi.PaginationParams) => {
      if (!accessToken) return;

      const offset = Number(pageParam) * limit;

      const response =
        await spotifyApi<SpotifyApi.UsersSavedAlbumsResponse>({
          endpoint: `me/albums`,
          params: { limit, offset },
          accessToken,
          onTokenExpired: refreshAccessToken,
        });

      const result: MediaApi.PaginatedResponse<MediaApi.Album[]> = {
        data:
          response.items.map((item) =>
            ConversionUtils.convertSpotifyAlbumFull(item.album)
          ) ?? [],
        nextPageParam: response.next ? Number(pageParam) + 1 : undefined,
      };

      return result;
    },
    [accessToken, refreshAccessToken]
  );

  const fetchAlbum = useCallback(
    async (id: string, _inLibrary?: boolean) => {
      if (!accessToken) return;

      const response = await spotifyApi<SpotifyApi.SingleAlbumResponse>({
        endpoint: `albums/${id}`,
        accessToken,
        onTokenExpired: refreshAccessToken,
      });

      return ConversionUtils.convertSpotifyAlbumFull(response);
    },
    [accessToken, refreshAccessToken]
  );

  const fetchArtists = useCallback(
    async ({ pageParam, limit }: MediaApi.PaginationParams) => {
      if (!accessToken) return;

	  /**
       * previously used cursor pagination and does not sort returned followed
       * artists. If "alphabetical" is enabled, fetch all cursor pages up front 
	   * (max 50 per request), sort client-side ignoring leading "The "
       */
      if (getArtistSortMode() === "alphabetical") {
        if (pageParam && pageParam !== 0 && pageParam !== "0") {
          return { data: [], nextPageParam: undefined };
        }

        const loadPage = async (after?: string): Promise<MediaApi.Artist[]> => {
          const response: SpotifyApi.UsersFollowedArtistsResponse =
            await spotifyApi<SpotifyApi.UsersFollowedArtistsResponse>({
              endpoint: `me/following`,
              params: {
                type: "artist",
                limit: 50,
                after: safeParseAfter(after),
              },
              accessToken,
              onTokenExpired: refreshAccessToken,
            });

          const pageItems =
            response.artists?.items.map(
              ConversionUtils.convertSpotifyArtistFull
            ) ?? [];

          const nextAfter = response.artists?.next
            ? pageItems[pageItems.length - 1]?.id
            : undefined;

          if (!nextAfter) return pageItems;
          return [...pageItems, ...(await loadPage(nextAfter))];
        };

        const allArtists = await loadPage();
        const sortKey = (name: string) => name.replace(/^the\s+/i, "").trim();

        allArtists.sort((a, b) =>
          sortKey(a.name).localeCompare(sortKey(b.name), undefined, {
            sensitivity: "base",
          })
        );

        return {
          data: allArtists,
          nextPageParam: undefined,
        };
      }

      const cursor = typeof pageParam === "string" ? pageParam : undefined;

      const response =
        await spotifyApi<SpotifyApi.UsersFollowedArtistsResponse>({
          endpoint: `me/following`,
          params: {
            type: "artist",
            limit,
            after: safeParseAfter(cursor),
          },
          accessToken,
          onTokenExpired: refreshAccessToken,
        });

      const data =
        response.artists?.items.map(
          ConversionUtils.convertSpotifyArtistFull
        ) ?? [];

      const result: MediaApi.PaginatedResponse<MediaApi.Artist[]> = {
        data,
        nextPageParam: response.artists?.next
          ? data[data.length - 1]?.id
          : undefined,
      };

      return result;
    },
    [accessToken, refreshAccessToken]
  );

  const fetchArtistAlbums = useCallback(
    async (id: string, _inLibrary?: boolean) => {
      if (!accessToken) return;

      const loadPage = async (
        offset = 0
      ): Promise<SpotifyApi.AlbumObjectSimplified[]> => {
        const response = await spotifyApi<SpotifyApi.ArtistsAlbumsResponse>({
          endpoint: `artists/${id}/albums`,
          params: {
            include_groups: "album,single",
            limit: 10,
            offset,
          },
          accessToken,
          onTokenExpired: refreshAccessToken,
        });

        const pageItems = response.items ?? [];

        if (!response.next || pageItems.length === 0) return pageItems;
        return [...pageItems, ...(await loadPage(offset + pageItems.length))];
      };

      const allItems = await loadPage();
      const artistAlbums = new Set<string>();

      return allItems
        .filter((album) => {
          if (artistAlbums.has(album.name)) {
            return false;
          }
          artistAlbums.add(album.name);
          return true;
        })
        .map(ConversionUtils.convertSpotifyAlbumSimplified);
    },
    [accessToken, refreshAccessToken]
  );

  const fetchPlaylists = useCallback(
    async ({ pageParam, limit }: MediaApi.PaginationParams) => {
      if (!accessToken) return;

      const offset = Number(pageParam) * limit;

      const response =
        await spotifyApi<SpotifyApi.ListOfCurrentUsersPlaylistsResponse>({
          endpoint: "me/playlists",
          params: { limit, offset },
          accessToken,
          onTokenExpired: refreshAccessToken,
        });

      const result: MediaApi.PaginatedResponse<MediaApi.Playlist[]> = {
        data:
          response.items?.map(
            ConversionUtils.convertSpotifyPlaylistSimplified
          ) ?? [],
        nextPageParam: response.next ? Number(pageParam) + 1 : undefined,
      };

      return result;
    },
    [accessToken, refreshAccessToken]
  );

  const fetchPlaylist = useCallback(
    async (id: string, _inLibrary?: boolean) => {
      if (!accessToken) return;

      const response = await spotifyApi<SpotifyApi.PlaylistObjectFull>({
        endpoint: `playlists/${id}`,
        accessToken,
        onTokenExpired: refreshAccessToken,
      });

      return ConversionUtils.convertSpotifyPlaylistFull(response);
    },
    [accessToken, refreshAccessToken]
  );

  const fetchSearchResults = useCallback(
    async (query: string) => {
      if (!accessToken) return;

      const response = await spotifyApi<SpotifyApi.SearchResponse>({
        endpoint: `search`,
        accessToken,
        params: {
          q: query,
          type: "track,artist,album,playlist",
          limit: 15,
        },
        onTokenExpired: refreshAccessToken,
      });

      return ConversionUtils.convertSpotifySearchResults(response);
    },
    [accessToken, refreshAccessToken]
  );

  return {
    fetchAlbums,
    fetchAlbum,
    fetchArtists,
    fetchArtistAlbums,
    fetchPlaylists,
    fetchPlaylist,
    fetchSearchResults,
  };
};

export default useSpotifyDataFetcher;
