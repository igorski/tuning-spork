import { afterEach, describe, it, expect, vi } from "vitest";
import { APP_MODES, VIEW_OPTIONS } from "@/definitions/types";
import store, { createState } from "@/store";

const { getters, mutations, actions } = store;

const mockGetChordShape = vi.fn();
const mockSortChords = vi.fn();
vi.mock( "@/utils/chord-util", () => ({
    getChordShape: vi.fn(( ...args ) => mockGetChordShape( ...args )),
    sortChords: vi.fn(( ...args ) => mockSortChords( ...args )),
}));

const mockStore = vi.fn();
const mockRetrieve = vi.fn();
vi.mock( "@/utils/storage-util", () => ({
    store: vi.fn(( ...args ) => mockStore( ...args )),
    retrieve: vi.fn(( ...args ) => mockRetrieve( ...args )),
}));

describe( "Vuex store", () => {
    afterEach(() => {
        vi.resetAllMocks();
    });

    describe( "getters", () => {
        it( "should be able to determine whether the current app mode is the Scale Viewer-mode", () => {
            expect( getters.isScaleViewer( createState({ appMode: APP_MODES.NAME_MY_CHORD }))).toBe( false );
            expect( getters.isScaleViewer( createState({ appMode: APP_MODES.SCALE_VIEWER }))).toBe( true );
        });

        it( "should be able to determine whether the current app mode is the Name My Chord-mode", () => {
            expect( getters.isNameMyChord( createState({ appMode: APP_MODES.NAME_MY_CHORD }))).toBe( true );
            expect( getters.isNameMyChord( createState({ appMode: APP_MODES.SCALE_VIEWER }))).toBe( false );
        });

        describe( "when retrieving the current view option", () => {
            it.each(
                [ VIEW_OPTIONS.FRETS, VIEW_OPTIONS.NOTES, VIEW_OPTIONS.DEGREES ]
            )( `should return support option "%s" (when set) in the Scale Viewer-mode`, viewOption => {
                expect(
                    getters.viewOption( createState({ appMode: APP_MODES.SCALE_VIEWER, viewOption }))
                ).toEqual( viewOption );
            });

            it.each(
                [ VIEW_OPTIONS.FRETS, VIEW_OPTIONS.NOTES ]
            )( `should return support option "%s" (when set) in the Name My Chord-mode`, viewOption => {
                expect(
                    getters.viewOption( createState({ appMode: APP_MODES.NAME_MY_CHORD, viewOption }))
                ).toEqual( viewOption );
            });

            it( `should fall back to "notes" when the previously configured option was "degrees" in Name My Chord-mode`, () => {
                expect(
                    getters.viewOption( createState({ appMode: APP_MODES.NAME_MY_CHORD, viewOption: VIEW_OPTIONS.DEGREES }))
                ).toEqual( VIEW_OPTIONS.NOTES );
            });
        });

        it( "should be able to translate a scale's note intervals to notes corresponding to the selected key", () => {
            const state = createState({ scaleId: "minor", key: "C" });

            expect( getters.availableScaleNotes( state )).toEqual([
                "C", "D", "D#", "F", "G", "G#", "A#"
            ]);
        });

        it( "should be able to retrieve the chords for a scale, reflecting the selected key and tuning", () => {
            const state = createState({ scaleId: "minor", key: "E" });

            mockSortChords.mockImplementation( chords => chords );

            const chords = getters.availableScaleChords( state, {
                availableScaleNotes: getters.availableScaleNotes( state ),
                availableStringAmountsForCurrentInstrument: getters.availableStringAmountsForCurrentInstrument( state ),
            });

            expect( chords ).toHaveLength( 52 );
            
            expect( mockSortChords ).toHaveBeenCalledTimes( 7 );
            expect( mockGetChordShape ).toHaveBeenCalledWith(
                [ "E", "A", "D", "G", "B", "E" ], "E", [ 0, 2, 7 ], expect.any( Number ),
                { thumb: state.settings.thumb, beginner: state.settings.beginner },
            );
        });

        it( "should be able to format the chosen key and scale using the scale name instead of id", () => {
            const state = createState({ scaleId: "minor", key: "C", scaleName: "aeolian" });

            expect( getters.scaleName( state )).toEqual( "C Aeolian" );
        });

        describe( "when retrieving the alternate names for a scale", () => {
            it( "should be able to retrieve a formatted version of the names provided in the names list", () => {
                const state = createState({ scaleId: "blues major", scaleName: "blues major" });
                
                expect( getters.scaleAltNames( state )).toEqual( "Ritusen / Scottish Pentatonic" );
            });

            it( "should be able to retrieve a formatted version of the other names when the selected name is one of the alternate names", () => {
                const state = createState({ scaleId: "blues major", scaleName: "ritusen" });
                
                expect( getters.scaleAltNames( state )).toEqual( "Blues Major / Scottish Pentatonic" );
            });
        });
    });

    describe( "mutations", () => {
        it( "should be able to set the selected scale by its identifying key", () => {
            const state = createState({ scaleId: "major" });

            mutations.setScaleId( state, "minor" );

            expect( state.scaleId ).toEqual( "minor" );
        });

        it( "should be able to set the selected scale by one of its names", () => {
            const state = createState({ scaleName: "major" });

            mutations.setScaleName( state, "ionian" );

            expect( state.scaleName ).toEqual( "ionian" );
        });

        it( "should be able to set the selected chord", () => {
            const state = createState();

            const mockChord = { name: "C5" };

            mutations.setSelectedChord( state, mockChord );

            expect( state.selectedChord ).toEqual( mockChord );
        });

        it( "should be able to update known settings", () => {
            const state = createState({ settings: { thumb: false, beginner: false } });

            mutations.setSetting( state, { setting: "thumb", value: true });
            expect( state.settings.thumb ).toEqual( true );

            mutations.setSetting( state, { setting: "beginner", value: true });
            expect( state.settings.beginner ).toEqual( true );

            mutations.setSetting( state, { setting: "nonExistent", value: true });
            expect( state.settings.nonExistent ).toBeUndefined();
        });
    });

    describe( "actions", () => {
        it( "should be able to store settings", () => {
            const state = createState({
                settings: {
                    thumb: false,
                    beginner: true,
                    chordOptions: {
                        power: true,
                        basic: false,
                        extended: true,
                    },
                },
            });
            actions.storeSettings({ state });

            expect( mockStore ).toHaveBeenCalledWith(
                expect.any( String ),
                `{"thumb":false,"beginner":true,"chordOptions":{"power":true,"basic":false,"extended":true}}`
            );
        });

        it( "should be able to restore saved settings", () => {
            const commit = vi.fn();
            mockRetrieve.mockReturnValueOnce(
                 `{"thumb":false,"beginner":true,"chordOptions":{"power":true,"basic":false,"extended":true}}`
            );

            actions.restoreSettings(({ commit }));

            expect( commit ).toHaveBeenCalledTimes( 5 );
            expect( commit ).toHaveBeenNthCalledWith( 1, "setSetting", { setting: "thumb", value: false });
            expect( commit ).toHaveBeenNthCalledWith( 2, "setSetting", { setting: "beginner", value: true });
            expect( commit ).toHaveBeenNthCalledWith( 3, "setChordOption", { option: "power", value: true });
            expect( commit ).toHaveBeenNthCalledWith( 4, "setChordOption", { option: "basic", value: false });
            expect( commit ).toHaveBeenNthCalledWith( 5, "setChordOption", { option: "extended", value: true });
        });
    });
});