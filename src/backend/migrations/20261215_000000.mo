import Map "mo:core/Map";
import List "mo:core/List";

module {
  // Inline every project type a stable field references; the chain must not import project files.
  type Favorite = {
    address : Text;
    pinnedAt : Int;
  };

  type CustomToken = {
    ledgerCanisterId : Text;
    indexCanisterId : ?Text;
    symbol : Text;
    decimals : Nat8;
    addedAt : Int;
  };

  type Suggestion = {
    id : Nat;
    author : Principal;
    text : Text;
    createdAt : Int;
  };

  type Comment = {
    id : Nat;
    suggestionId : Nat;
    author : Principal;
    text : Text;
    createdAt : Int;
  };

  type SuggestionStore = {
    suggestions : Map.Map<Nat, Suggestion>;
    comments : Map.Map<Nat, List.List<Comment>>;
    var nextSuggestionId : Nat;
    var nextCommentId : Nat;
  };

  // Equals the NewActor of 20260921_000000.mo.
  type OldActor = {
    labelStore : Map.Map<Principal, Map.Map<Text, Text>>;
    favoriteStore : Map.Map<Principal, List.List<Favorite>>;
    customTokenStore : Map.Map<Principal, Map.Map<Text, CustomToken>>;
  };

  type NewActor = {
    labelStore : Map.Map<Principal, Map.Map<Text, Text>>;
    favoriteStore : Map.Map<Principal, List.List<Favorite>>;
    customTokenStore : Map.Map<Principal, Map.Map<Text, CustomToken>>;
    suggestionStore : SuggestionStore;
  };

  public func migration(old : OldActor) : NewActor {
    {
      labelStore = old.labelStore;
      favoriteStore = old.favoriteStore;
      customTokenStore = old.customTokenStore;
      suggestionStore = {
        suggestions = Map.empty();
        comments = Map.empty();
        var nextSuggestionId = 0;
        var nextCommentId = 0;
      };
    };
  };
};
