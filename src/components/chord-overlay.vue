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
        class="chord-overlay"
        @click="closeOverlay()"
    >
        <h2 class="chord-overlay__name">{{ chord.name }}</h2>
        <button
            class="close-button"
            type="button"
            title="Close"
            @click="closeOverlay()"
        >&#x2715;</button>
        <div
            v-if="sortedShapes.length"
            class="chord-overlay__shapes"
        >
            <chord-shape
                v-for="(shape, index) in sortedShapes"
                :key="`shape${index}`"
                :first-string="shape.firstString"
                :first-fret="shape.firstFret"
                :fretted-notes="shape.frettedNotes"
                :visible-frets="visibleFrets"
                class="chord-overlay__shape"
            />
        </div>
        <p
            v-else
            class="chord-overlay__description"
        >
            Could not resolve shapes for {{ chord.name }} for {{ instrumentType }} in {{ tuning.name }} tuning.
            This is either due to the tuning require an impossible chord shape or this application
            requiring further development.
        </p>
        <div class="chord-overlay__info">
            <div class="chord-overlay__info-entry">
                <span class="chord-overlay__info-entry-name">Notes: </span>
                <span>{{ chord.notes.join( ", " ) }}</span>
            </div>
            <div class="chord-overlay__info-entry">
                <span class="chord-overlay__info-entry-name">Degrees: </span>
                <span>{{ degrees.join( ", " ) }}</span>
            </div>
        </div>
    </div>
</template>

<script>
import { mapState, mapGetters } from "vuex";
import ChordShape from "./chord-shape.vue";

export default {
    emits: [ "close" ],
    components: {
        ChordShape,
    },
    props: {
        chord: {
            type: Object,
            required: true
        },
    },
    data: () => ({
        // TODO: allow more frets for shorter scale instruments (e.g. ukelele)?
        // or at a higher fret range (e.g. beyond 12th)?
        visibleFrets: 4,
    }),
    computed: {
        ...mapState([
            "instrumentType",
            "tuning",
        ]),
        ...mapGetters([
            "availableScaleNotes",
        ]),
        sortedShapes() {
            // lower frets first
            return [ ...this.chord.shapes ].sort(( a, b ) => {
                if ( a.firstFret < b.firstFret ) return -1;
                if ( a.firstFret > b.firstFret ) return 1;
                return 0;
            });
        },
        degrees() {
            return this.chord.notes.map( note => this.availableScaleNotes.indexOf( note ) + 1 );
        },
    },
    methods: {
        closeOverlay() {
            this.$emit( "close" );
        },
    }
};
</script>

<style lang="scss" scoped>
@use "@/styles/_mixins";
@use "@/styles/_variables";

.chord-overlay {
    position: fixed;
    background-color: variables.$color-1;
    color: variables.$color-2;
    z-index: variables.$z-index-chords;
    text-align: center;

    &__name {
        padding-bottom: variables.$spacing-medium;
    }

    &__info {
        padding: 0 variables.$spacing-xlarge;
        margin: variables.$spacing-medium 0;
        border-top: 1px solid variables.$color-2;
        padding-top: variables.$spacing-medium;
        
        &-entry {
            display: flex;
            justify-content: space-between;

            &-name {
                font-weight: bold;
                text-align: left;
                width: 80px;
            }
        }
    }

    &__shape {
        display: inline-block;
        margin: variables.$spacing-large variables.$spacing-large 0;
    }

    &__description {
        padding: 0 variables.$spacing-small;
    }
}

.close-button {
    display: none; // mobile only
}

/* anything above mobile view */

@include mixins.large() {
    .chord-overlay {
        width: 50%;
        max-width: 600px;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        cursor: pointer;
        @include mixins.noSelect();
    }
}

/* mobile view */

@include mixins.mobile() {
    .chord-overlay {
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        @include mixins.boxSize();

        &__shapes {
            overflow-y: scroll;
        }

        &__shape {
            margin: variables.$spacing-large variables.$spacing-small;
        }
    }

    .close-button {
        @include mixins.ghostButton();
        display: block;
        position: absolute;
        top: variables.$spacing-large;
        right: variables.$spacing-medium;
        color: variables.$color-2;
    }
}
</style>
