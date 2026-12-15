import Map "mo:core/Map";
import List "mo:core/List";

module {
  public type Timestamp = Int;

  /// A suggestion on the public wall. Immutable once posted; the author is
  /// always the caller principal at post time.
  public type Suggestion = {
    id : Nat;
    author : Principal;
    text : Text;
    createdAt : Timestamp;
  };

  /// A comment on a suggestion. Immutable once posted.
  public type Comment = {
    id : Nat;
    suggestionId : Nat;
    author : Principal;
    text : Text;
    createdAt : Timestamp;
  };

  /// Stable state: suggestions by id, comments grouped by suggestion id
  /// (in posting order, oldest first), and id counters.
  public type SuggestionStore = {
    suggestions : Map.Map<Nat, Suggestion>;
    comments : Map.Map<Nat, List.List<Comment>>;
    var nextSuggestionId : Nat;
    var nextCommentId : Nat;
  };

  /// Public view of a suggestion with its comments (oldest first).
  public type SuggestionView = {
    id : Nat;
    author : Principal;
    text : Text;
    createdAt : Timestamp;
    comments : [Comment];
  };
};
