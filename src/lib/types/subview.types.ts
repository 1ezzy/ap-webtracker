import type { Snippet } from 'svelte';

export type SubviewlModel = {
	subviews: Subview[];
	selectedSubviewIndex: number;
};

type Subview = {
	tabLabel: string;
	subviewTitle: string;
	subviewTabSnippet: Snippet;
};
