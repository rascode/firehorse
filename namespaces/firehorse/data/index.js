// firehorse-data: the semantic types, the display rules and the option sets, as one import.
// The same files are also exported one by one (firehorse-data/semantic-types.json and so on).
import semanticTypes from "./dist/semantic-types.json" with { type: "json" };
import displayRules from "./dist/display-rules.json" with { type: "json" };
import optionSets from "./dist/option-sets.json" with { type: "json" };

export { semanticTypes, displayRules, optionSets };
