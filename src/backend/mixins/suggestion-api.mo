import SuggestionLib "../lib/suggestion";
import Types "../types/suggestion";

mixin (suggestionStore : Types.SuggestionStore) {
  /// List every suggestion, newest first, with comments oldest first. Open to anyone, including anonymous callers.
  public query func listSuggestions() : async [Types.SuggestionView] {
    SuggestionLib.listSuggestions(suggestionStore);
  };

  /// Post a suggestion. The author is the caller; anonymous callers trap. Text must be 1-1000 characters.
  public shared ({ caller }) func postSuggestion(text : Text) : async Types.SuggestionView {
    SuggestionLib.postSuggestion(suggestionStore, caller, text);
  };

  /// Comment on a suggestion. The author is the caller; anonymous callers trap. Text must be 1-1000 characters.
  public shared ({ caller }) func addComment(suggestionId : Nat, text : Text) : async Types.Comment {
    SuggestionLib.addComment(suggestionStore, caller, suggestionId, text);
  };

  /// Remove a suggestion with its comments. Traps unless the caller is the original author.
  public shared ({ caller }) func removeSuggestion(suggestionId : Nat) : async () {
    SuggestionLib.removeSuggestion(suggestionStore, caller, suggestionId);
  };
};
