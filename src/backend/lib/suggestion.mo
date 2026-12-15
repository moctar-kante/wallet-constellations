import Map "mo:core/Map";
import List "mo:core/List";
import Nat "mo:core/Nat";
import Time "mo:core/Time";
import Runtime "mo:core/Runtime";
import Types "../types/suggestion";

module {
  public type SuggestionStore = Types.SuggestionStore;

  /// Maximum allowed length (in characters) of suggestion and comment text.
  public let maxTextLength : Nat = 1000;

  func requireSignedIn(caller : Principal) {
    if (caller.isAnonymous()) Runtime.trap("Sign in to post");
  };

  func requireValidText(text : Text) {
    if (text.trim(#predicate(func c = c.isWhitespace())).size() == 0) {
      Runtime.trap("Text must not be empty");
    };
    if (text.size() > maxTextLength) {
      Runtime.trap("Text must be 1000 characters or fewer");
    };
  };

  func commentsOf(store : Types.SuggestionStore, suggestionId : Nat) : [Types.Comment] {
    switch (store.comments.get(suggestionId)) {
      case (?list) list.toArray();
      case null [];
    };
  };

  func toView(store : Types.SuggestionStore, s : Types.Suggestion) : Types.SuggestionView {
    {
      id = s.id;
      author = s.author;
      text = s.text;
      createdAt = s.createdAt;
      comments = commentsOf(store, s.id);
    };
  };

  /// All suggestions newest first, each with comments oldest first.
  public func listSuggestions(store : Types.SuggestionStore) : [Types.SuggestionView] {
    store.suggestions.reverseEntries().map(func((_, s)) = toView(store, s)).toArray();
  };

  /// Create a suggestion authored by `caller`. Traps for anonymous callers,
  /// empty text, or text longer than maxTextLength.
  public func postSuggestion(store : Types.SuggestionStore, caller : Principal, text : Text) : Types.SuggestionView {
    requireSignedIn(caller);
    requireValidText(text);
    let suggestion : Types.Suggestion = {
      id = store.nextSuggestionId;
      author = caller;
      text;
      createdAt = Time.now();
    };
    store.nextSuggestionId += 1;
    store.suggestions.add(suggestion.id, suggestion);
    toView(store, suggestion);
  };

  /// Add a comment authored by `caller`. Traps for anonymous callers, empty or
  /// too-long text, or an unknown suggestion.
  public func addComment(store : Types.SuggestionStore, caller : Principal, suggestionId : Nat, text : Text) : Types.Comment {
    requireSignedIn(caller);
    requireValidText(text);
    if (not store.suggestions.containsKey(suggestionId)) {
      Runtime.trap("Suggestion not found");
    };
    let comment : Types.Comment = {
      id = store.nextCommentId;
      suggestionId;
      author = caller;
      text;
      createdAt = Time.now();
    };
    store.nextCommentId += 1;
    switch (store.comments.get(suggestionId)) {
      case (?list) { list.add(comment) };
      case null {
        let list = List.empty<Types.Comment>();
        list.add(comment);
        store.comments.add(suggestionId, list);
      };
    };
    comment;
  };

  /// Remove a suggestion and its comments. Traps unless `caller` is the author.
  public func removeSuggestion(store : Types.SuggestionStore, caller : Principal, suggestionId : Nat) {
    requireSignedIn(caller);
    let suggestion = store.suggestions.get(suggestionId) ?? Runtime.trap("Suggestion not found");
    if (suggestion.author != caller) {
      Runtime.trap("Only the original author can remove this suggestion");
    };
    store.suggestions.remove(suggestionId);
    store.comments.remove(suggestionId);
  };
};
