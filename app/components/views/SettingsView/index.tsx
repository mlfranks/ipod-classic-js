import { useCallback, useMemo, useState, useEffect } from "react";
// useState to watch localStorage to trigger re-render when Setting toggled
// useEffect to live update MENU text
import { useQueryClient } from "@tanstack/react-query";
// clears cached Artist sort results when user toggles method in Settings

import { defineView } from "@/components/views/defineView";
import { getConditionalOption } from "@/components/SelectableList";
import { SelectableListOption } from "@/components/SelectableList";
import SelectableListView from "@/components/SelectableListView";
import { SplitScreenPreview } from "@/components/previews";
import {
  ColorScheme,
  getColorSchemeDisplayName,
} from "@/utils/colorScheme";
import {
  ArtistSortMode,
  getArtistSortMode,
  setArtistSortMode,
} from "@/utils/artistSort";
import {
  HighlightColor,
  getHighlightColor,
  setHighlightColor,
} from "@/utils/highlightColor";
import { 
  MENU_LABEL_CHANGE_EVENT,
  setMenuLabel,
} from "@/utils/menuLabel";
import {
  useAudioPlayer,
  useMusicKit,
  useSettings,
  useSignInOptions,
  useSpotifySDK,
  useViewContext,
  useKeyboardInput,
} from "@/hooks";

const THEMES = ["silver", "black", "u2"] as const;

const ARTIST_SORT: readonly ArtistSortMode[] = ["default", "alphabetical"];

const getArtistSortLabel = (mode: ArtistSortMode) =>
  mode.charAt(0).toUpperCase() + mode.slice(1);

const HIGHLIGHT_COLORS: readonly HighlightColor[] = ["blue", "red", "green"];

const getHighlightLabel = (color: HighlightColor) =>
  color.charAt(0).toUpperCase() + color.slice(1);

const COLOR_SCHEMES: readonly ColorScheme[] = ["default", "dark"];

const SERVICE_LABELS = {
  apple: "Apple Music",
  spotify: "Spotify",
} as const;

const formatCurrentLabel = (label: string, isCurrent: boolean) =>
  `${label}${isCurrent ? " (Current)" : ""}`;

const getThemeLabel = (theme: (typeof THEMES)[number]) => {
  if (theme === "u2") return "U2 Edition";
  return theme.charAt(0).toUpperCase() + theme.slice(1);
};

const _SettingsView = () => {
  const {
    isAuthorized,
    isAppleAuthorized,
    isSpotifyAuthorized,
    isOffline,
    service,
    deviceTheme,
    setDeviceTheme,
    colorScheme,
    setColorScheme,
    shuffleMode,
    repeatMode,
    hapticsEnabled,
    setHapticsEnabled,
  } = useSettings();
  const { setShuffleMode, setRepeatMode } = useAudioPlayer();
  const { signIn: signInWithApple, signOut: signOutApple } = useMusicKit();
  const { signOut: signOutSpotify, signIn: signInWithSpotify } =
    useSpotifySDK();
  const signInOptions = useSignInOptions();
  const { reset } = useAudioPlayer();
  const { showPopup } = useViewContext();
  const queryClient = useQueryClient();

  const createResetHandler = useCallback(
    (handler: () => void | Promise<void>) => () => {
      reset();
      handler();
    },
    [reset]
  );

  const createSignOutHandler = useCallback(
    (serviceName: string, handler: () => void | Promise<void>) => async () => {
      reset();
      await handler();
      showPopup({
        title: "Signed Out",
        description: `You have been signed out of ${serviceName}.`,
      });
    },
    [reset, showPopup]
  );

  const themeOptions: SelectableListOption[] = useMemo(
    () =>
      THEMES.map((theme) => ({
        type: "action",
        isSelected: deviceTheme === theme,
        label: formatCurrentLabel(getThemeLabel(theme), deviceTheme === theme),
        onSelect: () => setDeviceTheme(theme),
      })),
    [deviceTheme, setDeviceTheme]
  );

  const [artistSort, setArtistSort] = useState<ArtistSortMode>(() =>
    getArtistSortMode()
  );

  const artistSortOptions: SelectableListOption[] = useMemo(
    () =>
      ARTIST_SORT.map((mode) => ({
        type: "action",
        isSelected: artistSort === mode,
        label: formatCurrentLabel(
          getArtistSortLabel(mode),
          artistSort === mode
        ),
        onSelect: () => {
          setArtistSortMode(mode);
          setArtistSort(mode);
          queryClient.resetQueries();
        },
      })),
    [artistSort, queryClient]
  );

  const [highlightColor, setHighlightColorState] = useState<HighlightColor>(
    () => {
      const initial = getHighlightColor();
      setHighlightColor(initial);
      return initial;
    }
  );

  const highlightColorOptions: SelectableListOption[] = useMemo(
    () =>
      HIGHLIGHT_COLORS.map((color) => ({
        type: "action",
        isSelected: highlightColor === color,
        label: formatCurrentLabel(
          getHighlightLabel(color),
          highlightColor === color
        ),
        onSelect: () => {
          setHighlightColor(color);
          setHighlightColorState(color);
        },
      })),
    [highlightColor]
  );

  const colorSchemeOptions: SelectableListOption[] = useMemo(
    () =>
      COLOR_SCHEMES.map((mode) => ({
        type: "action",
        isSelected: colorScheme === mode,
        label: formatCurrentLabel(
          getColorSchemeDisplayName(mode),
          colorScheme === mode
        ),
        onSelect: () => {
          setColorScheme(mode);
        },
      })),
    [colorScheme, setColorScheme]
  );

  const {
    value: menuLabelInput,
    showKeyboard: showMenuLabelKeyboard,
  } = useKeyboardInput({
    onEnterPress: () => {
      setMenuLabel(menuLabelInput);
    },
  });

  useEffect(() => {
    if (!menuLabelInput) return;
    window.dispatchEvent(
      new CustomEvent(MENU_LABEL_CHANGE_EVENT, { detail: menuLabelInput })
    );
  }, [menuLabelInput]);

  // appearance preferences container - future options can be added alongside Highlight color.
  const visualsOptions: SelectableListOption[] = useMemo(
    () => [
	  {
        type: "actionSheet",
        label: "Color scheme",
        listOptions: colorSchemeOptions,
        preview: SplitScreenPreview.Settings,
      },
      {
        type: "actionSheet",
        label: "Highlight color",
        listOptions: highlightColorOptions,
        preview: SplitScreenPreview.Settings,
      },
      {
        type: "action",
        label: "Menu label",
        onSelect: showMenuLabelKeyboard,
      },
    ],
    [highlightColorOptions]
  );

  const serviceOptions: SelectableListOption[] = useMemo(
    () => [
      {
        type: "action",
        isSelected: service === "apple",
        label: formatCurrentLabel(SERVICE_LABELS.apple, service === "apple"),
        onSelect: createResetHandler(signInWithApple),
      },
      {
        type: "action",
        isSelected: service === "spotify",
        label: formatCurrentLabel(
          SERVICE_LABELS.spotify,
          service === "spotify"
        ),
        onSelect: createResetHandler(signInWithSpotify),
      },
    ],
    [service, createResetHandler, signInWithApple, signInWithSpotify]
  );

  const signOutOptions: SelectableListOption[] = useMemo(
    () => [
      ...getConditionalOption(isAppleAuthorized, {
        type: "action",
        label: SERVICE_LABELS.apple,
        onSelect: createSignOutHandler(SERVICE_LABELS.apple, signOutApple),
      }),
      ...getConditionalOption(isSpotifyAuthorized, {
        type: "action",
        label: SERVICE_LABELS.spotify,
        onSelect: createSignOutHandler(SERVICE_LABELS.spotify, signOutSpotify),
      }),
    ],
    [
      isAppleAuthorized,
      isSpotifyAuthorized,
      createSignOutHandler,
      signOutApple,
      signOutSpotify,
    ]
  );

  const options: SelectableListOption[] = useMemo(
    () => [
      {
        type: "view",
        label: "About",
        viewId: "about",
        preview: SplitScreenPreview.Settings,
      },
      /** Add an option to select between services signed into more than one. */
      ...getConditionalOption(isAuthorized && !isOffline, {
        type: "actionSheet",
        label: "Choose service",
        listOptions: serviceOptions,
        preview: SplitScreenPreview.Service,
      }),
      /** Add shuffle mode options */
      ...getConditionalOption(isAuthorized, {
        type: "actionSheet",
        label: "Shuffle",
        listOptions: [
          {
            type: "action",
            isSelected: shuffleMode === "off",
            label: `Off ${shuffleMode === "off" ? "(Current)" : ""}`,
            onSelect: () => setShuffleMode("off"),
          },
          {
            type: "action",
            isSelected: shuffleMode === "songs",
            label: `Songs ${shuffleMode === "songs" ? "(Current)" : ""}`,
            onSelect: () => setShuffleMode("songs"),
          },
          {
            type: "action",
            isSelected: shuffleMode === "albums",
            label: `Albums ${shuffleMode === "albums" ? "(Current)" : ""}`,
            onSelect: () => setShuffleMode("albums"),
          },
        ],
        preview: SplitScreenPreview.Settings,
      }),
      /** Add repeat mode options */
      ...getConditionalOption(isAuthorized, {
        type: "actionSheet",
        label: "Repeat",
        listOptions: [
          {
            type: "action",
            isSelected: repeatMode === "off",
            label: `Off ${repeatMode === "off" ? "(Current)" : ""}`,
            onSelect: () => setRepeatMode("off"),
          },
          {
            type: "action",
            isSelected: repeatMode === "one",
            label: `One ${repeatMode === "one" ? "(Current)" : ""}`,
            onSelect: () => setRepeatMode("one"),
          },
          {
            type: "action",
            isSelected: repeatMode === "all",
            label: `All ${repeatMode === "all" ? "(Current)" : ""}`,
            onSelect: () => setRepeatMode("all"),
          },
        ],
        preview: SplitScreenPreview.Settings,
      }),
      {
        type: "actionSheet",
        label: "Device theme",
        listOptions: themeOptions,
        preview: SplitScreenPreview.Theme,
      },
	  {
        type: "actionSheet",
        label: "Visuals",
        listOptions: visualsOptions,
        preview: SplitScreenPreview.Settings,
      },
      {
        type: "actionSheet",
        label: "Haptic feedback",
        listOptions: [
          {
            type: "action",
            isSelected: hapticsEnabled,
            label: `On ${hapticsEnabled ? "(Current)" : ""}`,
            onSelect: () => setHapticsEnabled(true),
          },
          {
            type: "action",
            isSelected: !hapticsEnabled,
            label: `Off ${!hapticsEnabled ? "(Current)" : ""}`,
            onSelect: () => setHapticsEnabled(false),
          },
        ],
        preview: SplitScreenPreview.Settings,
      },
      {
        type: "actionSheet",
        label: "Artist sort method",
        listOptions: artistSortOptions,
      },
      ...getConditionalOption(!!signInOptions, {
        type: "actionSheet",
        label: "Sign in",
        listOptions: signInOptions ?? [],
        preview: SplitScreenPreview.Music,
      }),
      /** Show the signout option for any services that are authenticated. */
      ...getConditionalOption(isAuthorized && !isOffline, {
        type: "actionSheet",
        label: "Sign out",
        listOptions: signOutOptions,
        preview: SplitScreenPreview.Service,
      }),
    ],
    [
      isAuthorized,
      isOffline,
      serviceOptions,
      themeOptions,
	  artistSortOptions,
      signInOptions,
      signOutOptions,
      shuffleMode,
      setShuffleMode,
      repeatMode,
      setRepeatMode,
      hapticsEnabled,
      setHapticsEnabled,
    ]
  );

  return <SelectableListView viewId="settings" options={options} />;
};

export const SettingsView = Object.assign(_SettingsView, {
  viewConfig: defineView({
    component: _SettingsView,
    type: "split",
    title: "Settings",
    isSplitScreen: true,
    preview: SplitScreenPreview.Settings,
  }),
});
