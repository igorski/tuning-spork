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
    <div class="tuning-spork">
        <application-menu />
        <div class="tuning-spork__app">
            <!-- scale/configuration menu toggle (mobile only) -->
            <div class="tuning-spork__configuration-buttons">
                <button
                    type="button"
                    class="tuning-spork__configuration-toggle"
                    :disabled="!isScaleViewer"
                    @click="setScaleSelectorOpened( !scaleSelectorOpened )"
                >Select scale</button>
                <button
                    type="button"
                    class="tuning-spork__configuration-toggle"
                    @click="setConfigurationOpened( !configurationOpened )"
                >Instrument setup</button>
            </div>
            <div class="tuning-spork__wrapper">
                <div class="tuning-spork__container">
                    <!-- scale configuration interface -->
                    <scale-selector
                        :enabled="isScaleViewer"
                        :class="{ expanded: scaleSelectorOpened }"
                        @close="setScaleSelectorOpened( false )"
                    />
                    <div class="tuning-spork__main">
                        <!-- instrument configuration -->
                        <div
                            class="tuning-spork__configuration"
                            :class="{ expanded: configurationOpened }"
                        >
                            <button
                                type="button"
                                class="close-button"
                                title="Close"
                                @click="setConfigurationOpened( false )"
                            >&#x2715;</button>
                            <instrument-selector
                                @open-tuner="handleTunerOpen()"
                            />
                        </div>
                        <div class="tuning-spork__content">
                            <!-- instrument fretboard -->
                            <fretboard-viewer />
                            <!-- "name my chord" mode -->
                            <name-my-chord v-if="!isScaleViewer" />
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <div
            v-if="showBlind"
            class="tuning-spork__blind"
            @click="setSelectedChord( null )"
        >
            <chord-overlay
                v-if="selectedChord !== null"
                :chord="selectedChord"
                @close="setSelectedChord( null )"
            />
            <tuner-window
                v-if="tunerOpened"
                @close="tunerOpened = false"
            />
        </div>
    </div>
</template>

<script>
import { defineAsyncComponent } from "vue";
import { mapActions, mapState, mapGetters, mapMutations } from "vuex";
import ApplicationMenu from "@/components/application-menu.vue";
import ChordOverlay from "@/components/chord-overlay.vue";
import FretboardViewer from "@/components/fretboard-viewer.vue";
import InstrumentSelector from "@/components/instrument-selector.vue";
import NameMyChord from "@/components/name-my-chord.vue";
import ScaleSelector from "@/components/scale-selector.vue";
import store from "@/store";

import "semantic-ui-css/components/dropdown.min.css"
import "vue-search-select/dist/VueSearchSelect.css";

export default {
    store,
    components: {
        ApplicationMenu,
        ChordOverlay,
        FretboardViewer,
        InstrumentSelector,
        NameMyChord,
        ScaleSelector,
        TunerWindow: defineAsyncComponent({
            loader: () => import( "@/components/tuner-window.vue" ),
        }),
    },
    data: () => ({
        tunerOpened: false,
    }),
    computed: {
        ...mapState([
            "appMode",
            "configurationOpened",
            "scaleSelectorOpened",
            "selectedChord",
            "windowSize",
        ]),
        ...mapGetters([
            "isScaleViewer",
        ]),
        showBlind() {
            return this.selectedChord || this.tunerOpened;
        },
    },
    created() {
        // no need to remove the below as we will require it throughout the application lifetime
        window.addEventListener( "resize", this.handleResize.bind( this ));
        this.restoreSettings();
    },
    methods: {
        ...mapMutations([
            "setConfigurationOpened",
            "setScaleSelectorOpened",
            "setSelectedChord",
            "setWindowSize",
        ]),
        ...mapActions([
            "restoreSettings",
        ]),
        handleResize() {
            this.setWindowSize({ width: window.innerWidth, height: window.innerHeight });
        },
        handleTunerOpen() {
            this.tunerOpened = true;
            this.setConfigurationOpened( false );
        },
    }
};
</script>

<style lang="scss">
/* global styles */
@use "@/styles/global";
</style>

<style lang="scss" scoped>
/* scoped styles */
@use "@/styles/_variables";
@use "@/styles/_mixins";
@use "@/styles/_typography";

.tuning-spork {
    @include mixins.ideal() {
        padding-top: variables.$app-ideal-top-margin;
        @include mixins.boxSize();
    }

    // &__app {
        
    // }

    // &__wrapper {
        
    // }

    &__container {
        flex: 1;

        @include mixins.large() {
            display: flex;
            justify-content: center;
            margin: 0 auto;
        }

        @include mixins.mobile() {
            padding: 0 variables.$spacing-medium 0;
        }
    }

    &__content {
        @include mixins.scrollableSectionInsideSplitContentContainer();
        
        @include mixins.large() {
            padding-bottom: variables.$spacing-small;
            @include mixins.fluidHeight();
        }
        
        @include mixins.mobile() {
            // important to keep scroll for scales w/few chords
            padding-bottom: #{variables.$spacing-xlarge + variables.$spacing-large};
        }

        & {
            max-width: variables.$app-width;
            width: 100%;
            overflow-x: hidden;

            @include mixins.ideal() {
                width: 100vw;
            }
        }
    }

    &__main {
        @include mixins.splitContentContainer();
        @include mixins.lessThanIdeal() {
            width: 100%;
        }
        @include mixins.mobile() {
           height: calc( 100vh - #{variables.$header-height + variables.$mobile-configuration-height });
        }
    }

    &__configuration {
        @include mixins.hiddenOnMobile();

        &-buttons {
            display: none; // mobile only
        }

        @include mixins.mobile() {
            &.expanded {
                padding: 0;
            }
            
            &-buttons {
                display: flex;
                height: variables.$mobile-configuration-height;
            }

            &-toggle {
                @include mixins.button();

                & {
                    background-color: variables.$color-2;
                    color: variables.$color-1;
                    padding: variables.$spacing-medium;
                    flex: 0.5;
                    border-radius: 0;
                    margin: 0 auto;
                }

                &:first-of-type {
                    border-right: 1px solid variables.$color-1;
                }
            }
        }
    }

    &__blind {
        position: fixed;
        z-index: variables.$z-index-blind;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background-color: rgba(0, 0, 0, .5);
    }
}
</style>
