import { createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'
export interface ProductBuild {
    selected: string[]
    supportId: string | null
    licenseId: string | null
    step: number
}

interface BuilderState {
    byProduct: Record<string, ProductBuild>
}

export const EMPTY_BUILD: ProductBuild = { selected: [], supportId: null, licenseId: null, step: 1 }

const initialState: BuilderState = { byProduct: {} }

function ensure(state: BuilderState, productId: string): ProductBuild {
    if (!state.byProduct[productId]) {
        state.byProduct[productId] = { ...EMPTY_BUILD, selected: [] }
    }
    return state.byProduct[productId]
}

const builderSlice = createSlice({
    name: 'builder',
    initialState,
    reducers: {
        setSelected: (state, action: PayloadAction<{ productId: string; selected: string[] }>) => {
            ensure(state, action.payload.productId).selected = action.payload.selected
        },
        setSupport: (state, action: PayloadAction<{ productId: string; supportId: string | null }>) => {
            ensure(state, action.payload.productId).supportId = action.payload.supportId
        },
        setLicense: (state, action: PayloadAction<{ productId: string; licenseId: string }>) => {
            ensure(state, action.payload.productId).licenseId = action.payload.licenseId
        },
        setStep: (state, action: PayloadAction<{ productId: string; step: number }>) => {
            ensure(state, action.payload.productId).step = action.payload.step
        },
        resetBuild: (state, action: PayloadAction<string>) => {
            delete state.byProduct[action.payload]
        },
    },
})

export const { setSelected, setSupport, setLicense, setStep, resetBuild } = builderSlice.actions
export function selectBuild(state: { builder: BuilderState }, productId: string): ProductBuild {
    return state.builder.byProduct[productId] ?? EMPTY_BUILD
}

export default builderSlice.reducer
