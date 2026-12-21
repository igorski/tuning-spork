/**
 * The MIT License (MIT)
 *
 * Copyright (c) 2019-2026 Igor Zinken - https://www.igorski.nl
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy of
 * this software and associated documentation files (the "Software"), to deal in
 * the Software without restriction, including without limitation the rights to
 * use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of
 * the Software, and to permit persons to whom the Software is furnished to do so,
 * subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS
 * FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR
 * COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER
 * IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN
 * CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
 */
<template>
    <div class="chord-list">
        <chord-overlay
            v-if="selectedChord !== null"
            :chord="selectedChord"
            @close="setSelectedChord( null )"
        />
        <fieldset v-if="false" class="chord-list__types">
            <div class="ui checkbox tuning-spork-checkbox">
                <input
                    type="checkbox"
                    v-model="powerChords"
                    id="powerChords"
                    name="powerChords"
                    data-event-power-chords-toggled
                />
                <label for="powerChords" class="tuning-spork-label">Power chords</label>
            </div>
            <div class="ui checkbox tuning-spork-checkbox">
                <input
                    type="checkbox"
                    v-model="basicChords"
                    id="basicChords"
                    name="basicChords"
                    data-event-basic-chords-toggled
                />
                <label for="basicChords" class="tuning-spork-label">Basic chords</label>
            </div>
            <div class="ui checkbox tuning-spork-checkbox">
                <input
                    type="checkbox"
                    v-model="extendedChords"
                    id="extendedChords"
                    name="extendedChords"
                    data-event-extended-chords-toggled
                />
                <label for="extendedChords" class="tuning-spork-label">Extended chords</label>
            </div>
        </fieldset>
        <p
            v-if="false"
            class="explanation"
        >
            These chords fit the chosen scale. You can use the above scale to improvise freely
            over a chord progression made of below chords.
            Hover over or tap the chord to view recommended fingerings for your instrument and its tuning.
        </p>
        <div class="chord-list__entries">
            <chord-shape
                v-for="item in filteredChords"
                :key="item.chord.name"
                :name="item.chord.name"
                :first-string="item.shape.firstString"
                :first-fret="item.shape.firstFret"
                :fretted-notes="item.shape.frettedNotes"
                class="chord-list__entry"
                @click="setSelectedChord( item.chord )"
            />
        </div>
    </div>
</template>

<script>
import { mapState, mapGetters, mapMutations } from "vuex";
import { getChordShape, isPowerChord } from "@/utils/chord-util";
import ChordOverlay from "./chord-overlay.vue";
import ChordShape from "./chord-shape.vue";

import "semantic-ui-css/components/checkbox.min.css";

export default {
    components: {
        ChordOverlay,
        ChordShape,
    },
    data: () => ({
        selectedChord: null,
    }),
    computed: {
        ...mapState([
            "chordOptions",
            "tuning",
        ]),
        ...mapGetters([
            "availableScaleChords",
        ]),
        powerChords: {
            get() {
                return this.chordOptions.power;
            },
            set( value ) {
                this.setChordOption({ option: "power", value });
            },
        },
        basicChords: {
            get() {
                return this.chordOptions.basic;
            },
            set( value ) {
                this.setChordOption({ option: "basic", value });
            }
        },
        extendedChords: {
            get() {
                return this.chordOptions.extended;
            },
            set( value ) {
                this.setChordOption({ option: "extended", value });
            }
        },
        filteredChords() {
            const tuning = [ ...this.tuning.strings ].reverse();

            return this.availableScaleChords.filter( chord => {
                if ( this.powerChords && isPowerChord( chord )) {
                    return chord;
                }
                if ( this.basicChords && chord.notes.length === 3 ) {
                    return chord;
                }
                if ( this.extendedChords && chord.notes.length > 3 ) {
                    return chord;
                }
                return null;
            })
            .filter( chord => chord.notes.length <= tuning.length )
            .map( chord => ({
                chord,
                shape: getChordShape( tuning, chord.notes[ 0 ], chord.intervals, 0, { thumb: false, beginner: true })
            }))
            .filter( chord => !!chord.shape );
        },
    },
    methods: {
        ...mapMutations([
            "setChordOption",
        ]),
        async setSelectedChord( chord = null ) {
            if ( chord && this.selectedChord?.name === chord.name ) {
                this.selectedChord = null;
                return;
            }
            if ( this.selectedChord ) {
                // unset current chord to prevent pooling of chord data
                this.selectedChord = null;
                await this.$nextTick();
            }
            this.selectedChord = chord;
        },
    }
};
</script>

<style lang="scss" scoped>
@use "@/styles/_mixins";
@use "@/styles/_variables";

.chord-list {
    padding: 0 variables.$spacing-medium;
    
    &__types {
        display: flex;
        border: none;
        padding: 0 0 variables.$spacing-small;
        margin: 0;
    }

    &__entries {
        @include mixins.styledScrollbars();

        & {
            overflow-x: auto;
            overflow-y: hidden;
            display: flex;
            gap: variables.$spacing-medium;
            padding-bottom: variables.$spacing-medium;
        }
    }

    &__entry {
        cursor: pointer;
        max-height: variables.$chord-shape-height;
        border-radius: variables.$spacing-medium;
        overflow: hidden;
        padding: 0;
    }
}
</style>
