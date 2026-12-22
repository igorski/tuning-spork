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
    <div
        class="chord-list"
        :class="{
            'chord-list--expanded': expanded,
        }"
    >
        <chord-overlay
            v-if="selectedChord !== null"
            :chord="selectedChord"
            @close="setSelectedChord( null )"
        />
        <p
            v-if="expanded"
            class="explanation"
        >
            These chords fit the chosen scale. You can use the above scale to improvise freely
            over a chord progression made of below chords.
            Click/tap the chord to view recommended fingerings for your instrument and its tuning.
        </p>
        <div
            class="chord-list__wrapper"
            :class="{
                'chord-list__wrapper--expanded': expanded,
            }"
        >
            <chord-settings
                v-if="expanded"
                class="chord-list__settings"
            />
            <div
                class="chord-list__entries"
                :class="{
                    'chord-list__entries--expanded': expanded,
                }"
            >
                <chord-shape
                    v-for="chord in filteredChords"
                    :key="chord.name"
                    :name="chord.name"
                    :first-string="chord.shapes[ 0 ].firstString"
                    :first-fret="chord.shapes[ 0 ].firstFret"
                    :fretted-notes="chord.shapes[ 0 ].frettedNotes"
                    class="chord-list__entry"
                    @click="setSelectedChord( chord )"
                />
            </div>
        </div>
    </div>
</template>

<script>
import { mapState, mapGetters } from "vuex";
import { isPowerChord } from "@/utils/chord-util";
import ChordOverlay from "./chord-overlay.vue";
import ChordSettings from "./chord-settings.vue";
import ChordShape from "./chord-shape.vue";

import "semantic-ui-css/components/checkbox.min.css";

export default {
    components: {
        ChordOverlay,
        ChordSettings,
        ChordShape,
    },
    props: {
        expanded: {
            type: Boolean,
            default: false,
        },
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
        filteredChords() {
            const tuning = [ ...this.tuning.strings ].reverse();

            return this.availableScaleChords.filter( chord => {
                if ( this.chordOptions.power && isPowerChord( chord )) {
                    return chord;
                }
                if ( this.chordOptions.basic && chord.notes.length === 3 ) {
                    return chord;
                }
                if ( this.chordOptions.extended && chord.notes.length > 3 ) {
                    return chord;
                }
                return null;
            })
            .filter( chord => chord.notes.length <= tuning.length && chord.shapes.length > 0 )
        },
    },
    methods: {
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

    &--expanded {
        @include mixins.fluidHeight();
    }

    &__wrapper {
        &--expanded {
            display: flex;
            @include mixins.fluidHeight();
            flex-direction: row;

            .chord-list__entries {
                height: fit-content;
                overflow-x: hidden;
                overflow-y: auto;
            }
        }
    }

    &__settings {
        max-height: stretch;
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

        &--expanded {
            flex-wrap: wrap;
            max-height: stretch;
        }

        @include mixins.tall() {
            justify-content: center;
            flex-wrap: wrap;
            overflow-x: hidden;
            overflow-y: auto;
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
