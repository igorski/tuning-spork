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
    <section class="chord-settings">
        <fieldset class="chord-settings__group">
            <legend>Chord types</legend>
            <div class="chord-settings__group-inputs">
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
                <!-- always show basic chords
                <div class="ui checkbox tuning-spork-checkbox">
                    <input
                        type="checkbox"
                        v-model="basicChords"
                        id="basicChords"
                        name="basicChords"
                        data-event-basic-chords-toggled
                    />
                    <label for="basicChords" class="tuning-spork-label">Basic chords</label>
                </div> -->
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
            </div>
        </fieldset>
        <fieldset class="chord-settings__group">
            <legend>Settings</legend>
            <div class="chord-settings__group-inputs">
                <div class="ui checkbox tuning-spork-checkbox">
                    <input
                        type="checkbox"
                        v-model="useThumb"
                        id="thumb"
                        name="thumb"
                        data-event-use-thumb-toggled
                    />
                    <label for="thumb" class="tuning-spork-label">Thumb-over grip</label>
                </div>
                <div class="ui checkbox tuning-spork-checkbox">
                    <input
                        type="checkbox"
                        v-model="beginnerOnly"
                        id="beginner"
                        name="beginner"
                        data-event-beginner-only-toggled
                    />
                    <label for="beginner" class="tuning-spork-label">Shorter stretches</label>
                </div>
            </div>
        </fieldset>
    </section>
</template>

<script>
import { mapActions, mapMutations, mapState } from "vuex";

export default {
    computed: {
        ...mapState([
            "settings",
        ]),
        powerChords: {
            get() {
                return this.settings.chordOptions.power;
            },
            set( value ) {
                this.updateChordOption( "power", value );
            },
        },
        basicChords: {
            get() {
                return this.settings.chordOptions.basic;
            },
            set( value ) {
                this.updateChordOption( "basic", value );
            }
        },
        extendedChords: {
            get() {
                return this.settings.chordOptions.extended;
            },
            set( value ) {
                this.updateChordOption( "extended", value );
            }
        },
        useThumb: {
            get() {
                return this.settings.thumb;
            },
            set( value ) {
                this.updateSetting( "thumb", value );
            },
        },
        beginnerOnly: {
            get() {
                return this.settings.beginner;
            },
            set( value ) {
                this.updateSetting( "beginner", value );
            },
        },
    },
    methods: {
        ...mapActions([
            "storeSettings",
        ]),
        ...mapMutations([
            "setChordOption",
            "setSetting",
        ]),
        updateChordOption( option, value ) {
            this.setChordOption({ option, value });
            this.storeSettings();
        },
        updateSetting( setting, value ) {
            this.setSetting({ setting, value });
            this.storeSettings();
        },
    }
};
</script>

<style lang="scss" scoped>
@use "@/styles/_mixins";
@use "@/styles/_variables";

.chord-settings {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    border-right: 1px solid variables.$color-5;
    margin-right: variables.$spacing-medium;
    padding: variables.$spacing-small 0;

    &__group {
        display: flex;
        flex-direction: column;
        gap: variables.$spacing-small;
        border: none;
        padding: 0 0 variables.$spacing-small;
        margin: 0;
        min-width: 200px;

        legend {
            font-weight: bold;
            padding: 0;
            margin-bottom: variables.$spacing-medium;
        }

        &-inputs {
            display: flex;
            flex-direction: column;
            gap: variables.$spacing-small;
        }
    }

    @include mixins.mobile() {
        flex-direction: row;
        flex-wrap: balance;
        border-right: none;
        border-bottom: 1px solid variables.$color-5;
        margin-bottom: variables.$spacing-medium;

        &__group {
            width: 100%;

            &-inputs {
                flex-direction: row;
                justify-content: space-between;
            }
        }
    }
}
</style>