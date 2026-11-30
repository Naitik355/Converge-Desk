
import React, { useEffect, useRef, useState } from 'react';

import {
  CarouselLayout,
  ConnectionStateToast,
  FocusLayout,
  FocusLayoutContainer,
  GridLayout,
  LayoutContextProvider,
  ParticipantTile,
  RoomAudioRenderer,
  useCreateLayoutContext,
  usePinnedTracks,
  useTracks,
  Chat,
  ControlBar,
} from '@livekit/components-react';

import {
  isEqualTrackRef,
  isTrackReference,
  isWeb,
  log,
} from '@livekit/components-core';

import { RoomEvent, Track } from 'livekit-client';


export default function FilteredVideoConference() {

  const [widgetState, setWidgetState] = useState({
    showChat: false,
    unreadMessages: 0,
    showSettings: false,
  });

  const lastAutoFocusedScreenShareTrack = useRef(null);

  // Get camera and screen-share tracks
  const allTracks = useTracks(
    [
      { source: Track.Source.Camera, withPlaceholder: true },
      { source: Track.Source.ScreenShare, withPlaceholder: false },
    ],
    {
      updateOnlyOn: [RoomEvent.ActiveSpeakersChanged],
      onlySubscribed: false,
    }
  );

  // Remove AI agents from the visible tracks
  const tracks = allTracks.filter(
    (track) => !track.participant.isAgent
  );

  const layoutContext = useCreateLayoutContext();

  const screenShareTracks = tracks
    .filter(isTrackReference)
    .filter(
      (track) =>
        track.publication.source === Track.Source.ScreenShare
    );

  const focusTrack = usePinnedTracks(layoutContext)?.[0];

  const carouselTracks = tracks.filter(
    (track) => !isEqualTrackRef(track, focusTrack)
  );

  const widgetUpdate = (state) => {
    log.debug('Updating widget state', state);
    setWidgetState(state);
  };

  // Keep screen-sharing focus functionality
  useEffect(() => {

    if (
      screenShareTracks.some(
        (track) => track.publication.isSubscribed
      ) &&
      lastAutoFocusedScreenShareTrack.current === null
    ) {
      layoutContext.pin.dispatch?.({
        msg: 'set_pin',
        trackReference: screenShareTracks[0],
      });

      lastAutoFocusedScreenShareTrack.current =
        screenShareTracks[0];

    } else if (
      lastAutoFocusedScreenShareTrack.current &&
      !screenShareTracks.some(
        (track) =>
          track.publication.trackSid ===
          lastAutoFocusedScreenShareTrack.current?.publication?.trackSid
      )
    ) {
      layoutContext.pin.dispatch?.({ msg: 'clear_pin' });

      lastAutoFocusedScreenShareTrack.current = null;
    }

    if (focusTrack && !isTrackReference(focusTrack)) {

      const updatedFocusTrack = tracks.find(
        (track) =>
          track.participant.identity ===
            focusTrack.participant.identity &&
          track.source === focusTrack.source
      );

      if (
        updatedFocusTrack !== focusTrack &&
        isTrackReference(updatedFocusTrack)
      ) {
        layoutContext.pin.dispatch?.({
          msg: 'set_pin',
          trackReference: updatedFocusTrack,
        });
      }
    }

  }, [
    screenShareTracks
      .map(
        (ref) =>
          `${ref.publication.trackSid}_${ref.publication.isSubscribed}`
      )
      .join(),
    focusTrack?.publication?.trackSid,
    tracks,
  ]);

  return (
    <div className="lk-video-conference">

      {isWeb() && (
        <LayoutContextProvider
          value={layoutContext}
          onWidgetChange={widgetUpdate}
        >

          <div className="lk-video-conference-inner">

            {!focusTrack ? (

              <div className="lk-grid-layout-wrapper">
                <GridLayout tracks={tracks}>
                  <ParticipantTile />
                </GridLayout>
              </div>

            ) : (

              <div className="lk-focus-layout-wrapper">
                <FocusLayoutContainer>

                  <CarouselLayout tracks={carouselTracks}>
                    <ParticipantTile />
                  </CarouselLayout>

                  <FocusLayout trackRef={focusTrack} />

                </FocusLayoutContainer>
              </div>

            )}

            <ControlBar
              controls={{
                chat: true,
                settings: false,
              }}
            />

          </div>

          <Chat
            style={{
              display: widgetState.showChat ? 'grid' : 'none',
            }}
          />

        </LayoutContextProvider>
      )}

      <RoomAudioRenderer />
      <ConnectionStateToast />

    </div>
  );
}
